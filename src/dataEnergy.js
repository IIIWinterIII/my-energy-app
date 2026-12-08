// Картинки из сборки и стартовая коллекция (только при самом первом запуске;
// дальше все изменения живут в IndexedDB).
import { catalog, lockedFieldsOf, SOURCE_FIELDS } from "./data/catalog";
import { EMPTY_ITEM } from "./store/collectionContext";

const imageModules = import.meta.glob("./assets/images/*.webp", {
  eager: true,
  import: "default",
});

// "asset:flash-original" -> URL картинки из сборки (хэш в имени меняется
// между сборками, поэтому в базе храним ключ, а не сам URL).
export const bundledImages = Object.fromEntries(
  Object.entries(imageModules).map(([path, url]) => [
    path.split("/").pop().replace(".webp", ""),
    url,
  ]),
);

export function resolveImage(image) {
  if (!image) return "";
  if (image.startsWith("asset:")) return bundledImages[image.slice(6)] ?? "";
  return image;
}

// Стартовая коллекция: один пример — Gorilla Original из базы.
// Без оценки и не в избранном: пользователь сам решает, что с ним делать.
export const STARTER_IDS = ["starter-gorilla-original"];

export function createStarterItems() {
  const entry =
    catalog.find((drink) => drink.id === "cat-gorilla-original") ?? catalog[0];
  if (!entry) return [];
  const now = Date.now();
  const fields = Object.fromEntries(
    SOURCE_FIELDS.map((field) => [field, entry[field] ?? ""]),
  );
  return [
    {
      ...EMPTY_ITEM,
      ...fields,
      id: STARTER_IDS[0],
      image: entry.image,
      description: entry.description,
      highlights: entry.highlights,
      locked: lockedFieldsOf(entry),
      source: { type: "catalog", catalogId: entry.id },
      rating: 0,
      favorite: false,
      timesDrunk: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

// Раньше при первом запуске создавались 8 демо-энергетиков (id "seed-1"…"seed-8").
// Убираем те, которых пользователь не касался (оценка, избранное, правка меняют
// updatedAt). Тронутые оставляем — это уже его данные.
export function removeUntouchedDemo(items) {
  const kept = items.filter(
    (item) =>
      !(
        String(item.id).startsWith("seed-") &&
        item.updatedAt - item.createdAt < 10000
      ),
  );
  return kept.length > 0 ? kept : createStarterItems();
}
