import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";

import { CollectionContext, EMPTY_ITEM } from "./collectionContext";
import { dbGet, dbSet, requestPersistentStorage } from "./db";
import { createStarterItems, removeUntouchedDemo } from "../dataEnergy";
import { lockedFieldsOf, SOURCE_FIELDS } from "../data/catalog";
import { DEFAULT_APPEARANCE } from "../utils/theme";
import { normalizeText } from "../utils/collection";

const BACKUP_FORMAT = "energy-collection-backup";
const DEFAULT_SETTINGS = { sort: "recent", ...DEFAULT_APPEARANCE };

function makeId() {
  return (
    crypto.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(16).slice(2)}`
  );
}

function toNumber(value) {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(String(value).replace(",", "."));
  return Number.isFinite(number) ? number : "";
}

// Приводит запись (из формы или из бэкапа) к единому виду.
function normalizeItem(raw) {
  const item = { ...EMPTY_ITEM, ...raw };
  return {
    ...item,
    id: String(item.id ?? makeId()),
    name: String(item.name).trim(),
    brand: String(item.brand).trim(),
    flavor: String(item.flavor).trim(),
    volume: toNumber(item.volume),
    caffeine: toNumber(item.caffeine),
    taurine: toNumber(item.taurine),
    sugar: item.sugarFree ? 0 : toNumber(item.sugar),
    carbs: toNumber(item.carbs),
    kcal: toNumber(item.kcal),
    ingredients: String(item.ingredients ?? ""),
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    sugarFree: Boolean(item.sugarFree),
    rating: Math.max(0, Math.min(5, Math.round(Number(item.rating) || 0))),
    favorite: Boolean(item.favorite),
    timesDrunk: Math.max(0, Math.round(Number(item.timesDrunk) || 0)),
    locked: Array.isArray(item.locked) ? item.locked : [],
    source: item.source ?? null,
    createdAt: Number(item.createdAt) || Date.now(),
    updatedAt: Date.now(),
  };
}

// Совпадает ли запись коллекции/списка с позицией базы или чужой коллекции.
function sameDrink(a, b) {
  const catalogA = a.catalogId ?? a.source?.catalogId;
  const catalogB = b.catalogId ?? b.source?.catalogId;
  if (catalogA && catalogB) return catalogA === catalogB;
  return normalizeText(a.name) === normalizeText(b.name);
}

// Неизменяемая часть: параметры + фото + описание.
function snapshotOf(entry) {
  const snapshot = Object.fromEntries(
    SOURCE_FIELDS.map((field) => [field, entry[field] ?? ""]),
  );
  return {
    ...snapshot,
    image: entry.image ?? "",
    highlights: Array.isArray(entry.highlights) ? entry.highlights : [],
    description: entry.description ?? "",
  };
}

function CollectionProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [imports, setImports] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const loaded = useRef(false);

  // Загрузка при старте. При первом запуске кладём стартовый пример.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [storedItems, storedSettings, storedWishlist, storedImports] =
        await Promise.all([
          dbGet("items"),
          dbGet("settings"),
          dbGet("wishlist"),
          dbGet("imports"),
        ]);
      if (cancelled) return;
      // dataVersion 2: старые 8 демо-энергетиков заменены одним примером.
      const needsDemoCleanup =
        Array.isArray(storedItems) && (storedSettings?.dataVersion ?? 1) < 2;
      setItems(
        !Array.isArray(storedItems)
          ? createStarterItems()
          : needsDemoCleanup
            ? removeUntouchedDemo(storedItems)
            : storedItems,
      );
      setWishlist(Array.isArray(storedWishlist) ? storedWishlist : []);
      setImports(Array.isArray(storedImports) ? storedImports : []);
      // У каждой установки свой id — по нему отличаем свою копию от чужой коллекции.
      const merged = { ...DEFAULT_SETTINGS, ...storedSettings };
      if (!merged.profile?.id)
        merged.profile = { id: makeId(), name: merged.profile?.name ?? "" };
      merged.dataVersion = 2;
      setSettings(merged);
      loaded.current = true;
      setReady(true);
      requestPersistentStorage();
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Каждое изменение сразу пишется в базу — ничего не теряется при закрытии.
  useEffect(() => {
    if (loaded.current) dbSet("items", items);
  }, [items]);

  useEffect(() => {
    if (loaded.current) dbSet("settings", settings);
  }, [settings]);

  useEffect(() => {
    if (loaded.current) dbSet("wishlist", wishlist);
  }, [wishlist]);

  useEffect(() => {
    if (loaded.current) dbSet("imports", imports);
  }, [imports]);

  const patchItem = useCallback((id, patch) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...(typeof patch === "function" ? patch(item) : patch),
              updatedAt: Date.now(),
            }
          : item,
      ),
    );
  }, []);

  const api = useMemo(() => {
    const getItem = (id) => items.find((item) => item.id === id);
    const findOwned = (entry) => items.find((item) => sameDrink(item, entry));
    const findWish = (entry) => wishlist.find((wish) => sameDrink(wish, entry));

    // Добавить в коллекцию из базы или чужой коллекции. Заполненные параметры блокируются.
    const addFromSource = (entry, source, extra = {}) => {
      const item = normalizeItem({
        ...snapshotOf(entry),
        id: makeId(),
        locked: lockedFieldsOf(entry),
        source,
        timesDrunk: 1,
        ...extra,
      });
      setItems((prev) => [item, ...prev]);
      setWishlist((prev) => prev.filter((wish) => !sameDrink(wish, item)));
      return item.id;
    };

    return {
      ready,
      items,
      wishlist,
      imports,
      settings,
      profile: settings.profile ?? { id: "", name: "" },
      getItem,
      findOwned,
      findWish,
      addFromSource,

      toggleFavorite: (id) =>
        patchItem(id, (item) => ({ favorite: !item.favorite })),
      setRating: (id, rating) => patchItem(id, { rating }),
      changeTimesDrunk: (id, delta) =>
        patchItem(id, (item) => ({
          timesDrunk: Math.max(0, (item.timesDrunk || 0) + delta),
        })),

      saveItem: (data) => {
        const existing = data.id ? getItem(data.id) : null;
        // Заблокированные параметры не меняются, даже если форму подделать.
        const protectedFields = existing
          ? Object.fromEntries(
              (existing.locked ?? []).map((field) => [field, existing[field]]),
            )
          : {};
        const item = normalizeItem({ ...data, ...protectedFields });
        setItems((prev) =>
          prev.some((other) => other.id === item.id)
            ? prev.map((other) => (other.id === item.id ? item : other))
            : [item, ...prev],
        );
        return item.id;
      },

      deleteItem: (id) => {
        const removed = getItem(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
        return removed;
      },

      restoreItem: (item) => {
        setItems((prev) =>
          prev.some((i) => i.id === item.id) ? prev : [item, ...prev],
        );
      },

      // ===== Хочу попробовать =====
      // entry — позиция базы, чужой коллекции или введённая вручную.
      addToWishlist: (entry, source = null, note = "") => {
        const wish = {
          ...snapshotOf(entry),
          id: makeId(),
          catalogId: source?.catalogId ?? entry.catalogId ?? null,
          source,
          note,
          createdAt: Date.now(),
        };
        setWishlist((prev) =>
          prev.some((w) => sameDrink(w, wish)) ? prev : [wish, ...prev],
        );
        return wish.id;
      },
      updateWish: (id, patch) =>
        setWishlist((prev) =>
          prev.map((wish) => (wish.id === id ? { ...wish, ...patch } : wish)),
        ),
      removeFromWishlist: (id) => {
        const removed = wishlist.find((wish) => wish.id === id);
        setWishlist((prev) => prev.filter((wish) => wish.id !== id));
        return removed;
      },
      restoreWish: (wish) =>
        setWishlist((prev) =>
          prev.some((w) => w.id === wish.id) ? prev : [wish, ...prev],
        ),

      // ===== Коллекции других людей =====
      getImport: (id) => imports.find((entry) => entry.id === id),
      removeImport: (id) =>
        setImports((prev) => prev.filter((entry) => entry.id !== id)),

      updateSettings: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
      updateProfile: (patch) =>
        setSettings((prev) => ({
          ...prev,
          profile: { ...prev.profile, ...patch },
        })),
      resetAppearance: () =>
        setSettings((prev) => ({ ...prev, ...DEFAULT_APPEARANCE })),

      exportData: () => ({
        format: BACKUP_FORMAT,
        version: 2,
        exportedAt: new Date().toISOString(),
        owner: settings.profile,
        items,
        wishlist,
        settings,
      }),

      // Разбор файла до импорта: чей он и что внутри.
      inspectBackup: (data) => {
        if (data?.format !== BACKUP_FORMAT || !Array.isArray(data.items)) {
          throw new Error("Это не файл коллекции энергетиков");
        }
        const ownerId = data.owner?.id ?? data.settings?.profile?.id ?? null;
        return {
          ownerName: data.owner?.name || data.settings?.profile?.name || "",
          ownership: !ownerId
            ? "unknown"
            : ownerId === settings.profile?.id
              ? "mine"
              : "foreign",
          count: data.items.length,
          exportedAt: data.exportedAt ?? null,
        };
      },

      // mode: "replace" — восстановить свою копию, "merge" — добавить к своей,
      // "friend" — сохранить отдельно как чужую коллекцию.
      importData: (data, mode = "merge") => {
        if (data?.format !== BACKUP_FORMAT || !Array.isArray(data.items)) {
          throw new Error("Это не файл коллекции энергетиков");
        }
        const imported = data.items.map((raw) => ({
          ...normalizeItem(raw),
          updatedAt: Number(raw.updatedAt) || Date.now(),
        }));

        if (mode === "friend") {
          const ownerId =
            data.owner?.id ?? data.settings?.profile?.id ?? makeId();
          const entry = {
            id: ownerId,
            owner: {
              id: ownerId,
              name:
                data.owner?.name || data.settings?.profile?.name || "Без имени",
            },
            exportedAt: data.exportedAt ?? null,
            importedAt: Date.now(),
            items: imported,
          };
          // Повторный импорт от того же человека обновляет его коллекцию.
          setImports((prev) => [
            entry,
            ...prev.filter((other) => other.id !== ownerId),
          ]);
          return { count: imported.length, importId: ownerId };
        }

        if (mode === "replace") {
          setSettings((prev) => ({
            ...DEFAULT_SETTINGS,
            ...data.settings,
            profile: data.owner ?? data.settings?.profile ?? prev.profile,
          }));
          if (Array.isArray(data.wishlist)) setWishlist(data.wishlist);
        }
        setItems((prev) => {
          if (mode === "replace") return imported;
          const byId = new Map(prev.map((item) => [item.id, item]));
          imported.forEach((item) => byId.set(item.id, item));
          return [...byId.values()];
        });
        return { count: imported.length };
      },

      resetToDemo: () => setItems(createStarterItems()),
      clearAll: () => setItems([]),
    };
  }, [ready, items, wishlist, imports, settings, patchItem]);

  return (
    <CollectionContext.Provider value={api}>
      {children}
    </CollectionContext.Provider>
  );
}

CollectionProvider.propTypes = {
  children: PropTypes.node,
};

export default CollectionProvider;
