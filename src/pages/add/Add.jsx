import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBookOpen,
  faCamera,
  faChevronLeft,
  faChevronRight,
  faEarthEurope,
  faImage,
  faLock,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

import OnlinePhotoSheet from "./components/OnlinePhotoSheet";
import ExternalItemSheet from "../../components_global/external_item/ExternalItemSheet";
import {
  catalog,
  NUTRITION_FIELDS,
  randomCatalogHint,
} from "../../data/catalog";
import CanImage from "../../components_global/CanImage";
import Rating from "../../components_global/rating/Rating";
import { EMPTY_ITEM, useCollection } from "../../store/collectionContext";
import { useToast } from "../../components_global/toast/toastContext";
import { compressImage } from "../../utils/image";
import { getBrands, normalizeText } from "../../utils/collection";
import "./Add.scss";

// Черновик нового энергетика переживает закрытие приложения.
const DRAFT_KEY = "energy-collection:add-draft";

const today = () => new Date().toISOString().slice(0, 10);

function loadDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    return draft ? { ...EMPTY_ITEM, ...draft } : null;
  } catch {
    return null;
  }
}

const NUMBER_FIELDS = NUTRITION_FIELDS.map(({ field, label, unit }) => ({
  name: field,
  label,
  unit,
}));

function AddForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const location = useLocation();
  const navigate = useNavigate();
  const goBack = () =>
    location.key !== "default" ? navigate(-1) : navigate(`/product/${id}`);
  const showToast = useToast();
  const { items, wishlist, getItem, saveItem, removeFromWishlist } =
    useCollection();
  const editing = isEdit ? getItem(id) : null;
  const [searchParams] = useSearchParams();
  // /add?wish=<id> — «Попробовал!» из списка желаний: форма заполняется из него.
  const wish = isEdit
    ? null
    : wishlist.find((w) => w.id === searchParams.get("wish"));

  const [form, setForm] = useState(
    () =>
      editing ??
      (wish && {
        ...EMPTY_ITEM,
        name: wish.name,
        brand: wish.brand,
        flavor: wish.flavor,
        image: wish.image,
        note: wish.note ?? "",
        triedAt: today(),
      }) ??
      loadDraft() ?? { ...EMPTY_ITEM, triedAt: today() },
  );
  // Подсказка в полях: реальная пара «бренд + вкус» из базы, каждый раз новая.
  const [hint, setHint] = useState(() => randomCatalogHint(items));
  const [catalogOpen, setCatalogOpen] = useState(false);
  const locked = new Set(editing?.locked ?? []);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInput = useRef(null);
  // /edit/:id?photo=online — сразу открыть поиск фото (кнопка «Добавить фото» в карточке).
  const [onlineOpen, setOnlineOpen] = useState(
    searchParams.get("photo") === "online",
  );
  const closeOnline = useCallback(() => setOnlineOpen(false), []);

  useEffect(() => {
    if (isEdit) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // фото не влезло в localStorage — черновик без сохранения, не страшно
    }
  }, [form, isEdit]);

  // Пока поля пустые — подсказка меняется раз в несколько секунд.
  const fieldsEmpty = !form.brand && !form.flavor;
  useEffect(() => {
    if (isEdit || !fieldsEmpty) return undefined;
    const timer = setInterval(() => setHint(randomCatalogHint(items)), 3500);
    return () => clearInterval(timer);
  }, [isEdit, fieldsEmpty, items]);

  const brands = useMemo(
    () => [
      ...new Set([...getBrands(items), ...catalog.map((entry) => entry.brand)]),
    ],
    [items],
  );

  // Введённый энергетик уже есть в базе — предложим взять его оттуда.
  const catalogMatch = useMemo(() => {
    if (isEdit) return null;
    const name = normalizeText(form.name || `${form.brand} ${form.flavor}`);
    return name
      ? catalog.find((entry) => normalizeText(entry.name) === name)
      : null;
  }, [isEdit, form.name, form.brand, form.flavor]);

  const duplicate = useMemo(() => {
    const name = normalizeText(form.name || `${form.brand} ${form.flavor}`);
    if (!name) return null;
    return items.find(
      (item) => item.id !== form.id && normalizeText(item.name) === name,
    );
  }, [items, form.name, form.brand, form.flavor, form.id]);

  const isDirty = useMemo(() => {
    if (isEdit) return true;
    return Boolean(
      form.name ||
      form.brand ||
      form.flavor ||
      form.image ||
      form.note ||
      form.rating,
    );
  }, [form, isEdit]);

  if (isEdit && !editing) {
    return (
      <div className="page">
        <div className="empty-state">
          <h2>Энергетик не найден</h2>
          <Link to="/" className="btn">
            К коллекции
          </Link>
        </div>
      </div>
    );
  }

  const update = (field, value) => {
    setError("");
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setPhotoBusy(true);
    try {
      update("image", await compressImage(file));
    } catch {
      showToast("Не получилось загрузить фото");
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name =
      form.name.trim() ||
      [form.brand, form.flavor].filter(Boolean).join(" ").trim();
    if (!name) {
      setError("Укажи название или хотя бы бренд");
      return;
    }
    const savedId = saveItem({ ...form, name });
    if (wish) removeFromWishlist(wish.id);
    if (isEdit) {
      showToast("Изменения сохранены");
      goBack();
    } else {
      localStorage.removeItem(DRAFT_KEY);
      showToast("Добавлено в коллекцию");
      navigate(`/product/${savedId}`, { replace: true });
    }
  };

  const clearDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setForm({ ...EMPTY_ITEM, triedAt: today() });
    setHint(randomCatalogHint(items));
    setError("");
  };

  const lockIcon = (field) =>
    locked.has(field) && (
      <FontAwesomeIcon
        icon={faLock}
        className="field-lock"
        title="Из базы, не меняется"
      />
    );

  return (
    <form className="page add-page" onSubmit={handleSubmit} noValidate>
      <header className="add-header">
        {isEdit && (
          <button
            type="button"
            className="add-back"
            aria-label="Назад"
            onClick={goBack}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
        )}
        <h1 className="page-title">
          {isEdit ? "Редактирование" : "Новый энергетик"}
        </h1>
        {!isEdit && isDirty && (
          <button type="button" className="add-clear" onClick={clearDraft}>
            Очистить
          </button>
        )}
      </header>

      {!isEdit && !wish && (
        <Link to="/catalog" className="add-catalog-cta">
          <span className="add-catalog-icon">
            <FontAwesomeIcon icon={faBookOpen} />
          </span>
          <span>
            <b>Пробовал раньше, но нет фото?</b>
            <small>Выбери из базы — останется поставить оценку</small>
          </span>
          <FontAwesomeIcon icon={faChevronRight} />
        </Link>
      )}

      {wish && (
        <p className="add-locked-banner">
          Из списка «Хочу попробовать». После сохранения он оттуда уберётся.
        </p>
      )}

      {locked.size > 0 && (
        <p className="add-locked-banner">
          <FontAwesomeIcon icon={faLock} />{" "}
          {editing.source?.type === "friend"
            ? `Параметры взяты из коллекции ${editing.source.ownerName} и не меняются.`
            : "Параметры взяты из базы и не меняются."}{" "}
          Можно менять оценку, впечатления и фото.
        </p>
      )}

      <div className="photo-picker">
        <button
          type="button"
          className={`photo-area ${form.image ? "has-photo" : ""}`}
          onClick={() => fileInput.current?.click()}
          disabled={photoBusy}
        >
          {form.image ? (
            <CanImage
              image={form.image}
              alt="Фото энергетика"
              brand={form.brand}
              flavor={form.flavor}
            />
          ) : (
            <span className="photo-empty">
              <FontAwesomeIcon icon={faCamera} />
              <span>{photoBusy ? "Обработка…" : "Сфотографировать банку"}</span>
              <span className="photo-empty-hint">или выбрать из галереи</span>
            </span>
          )}
        </button>
        <div className="photo-actions">
          <button
            type="button"
            className="btn btn-small"
            onClick={() => fileInput.current?.click()}
            disabled={photoBusy}
          >
            <FontAwesomeIcon icon={faImage} /> Камера / галерея
          </button>
          <button
            type="button"
            className="btn btn-small"
            onClick={() => setOnlineOpen(true)}
          >
            <FontAwesomeIcon icon={faEarthEurope} /> Из интернета
          </button>
        </div>
        {form.image && (
          <button
            type="button"
            className="photo-remove"
            aria-label="Убрать фото"
            onClick={() => update("image", "")}
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        )}
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          className="visually-hidden"
          tabIndex={-1}
          onChange={handlePhoto}
        />
        <OnlinePhotoSheet
          open={onlineOpen}
          initialQuery={
            form.name || [form.brand, form.flavor].filter(Boolean).join(" ")
          }
          onClose={closeOnline}
          onPick={({ image, stored }) => {
            update("image", image);
            if (stored === "link") {
              showToast("Сайт не дал скачать фото — сохранена ссылка на него");
            }
          }}
        />
      </div>

      <div className="form-group">
        <label className="field">
          <span className="field-label">Бренд {lockIcon("brand")}</span>
          <input
            type="text"
            list="brand-list"
            autoCapitalize="words"
            disabled={locked.has("brand")}
            placeholder={`Например, ${hint.brand}`}
            value={form.brand}
            onChange={(event) => update("brand", event.target.value)}
          />
          <datalist id="brand-list">
            {brands.map((brand) => (
              <option key={brand} value={brand} />
            ))}
          </datalist>
        </label>

        <label className="field">
          <span className="field-label">Вкус {lockIcon("flavor")}</span>
          <input
            type="text"
            autoCapitalize="sentences"
            disabled={locked.has("flavor")}
            placeholder={`Например, ${hint.flavor}`}
            value={form.flavor}
            onChange={(event) => update("flavor", event.target.value)}
          />
        </label>

        <label className="field">
          <span className="field-label">Название {lockIcon("name")}</span>
          <input
            type="text"
            disabled={locked.has("name")}
            placeholder={
              [form.brand, form.flavor].filter(Boolean).join(" ") || hint.name
            }
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
          />
          <span className="field-hint">
            Если не заполнить — соберём из бренда и вкуса
          </span>
        </label>

        {catalogMatch && !duplicate && (
          <button
            type="button"
            className="form-tip"
            onClick={() => setCatalogOpen(true)}
          >
            <FontAwesomeIcon icon={faBookOpen} /> «{catalogMatch.name}» есть в
            базе — взять параметры оттуда
          </button>
        )}

        {duplicate && (
          <p className="form-warning">
            Похоже, он уже есть в коллекции:{" "}
            <Link to={`/product/${duplicate.id}`}>{duplicate.name}</Link>
          </p>
        )}
      </div>

      <div className="form-group form-rating">
        <span className="field-label">Моя оценка</span>
        <Rating
          value={form.rating}
          size="lg"
          onChange={(value) => update("rating", value)}
        />
      </div>

      <div className="form-group">
        <label className="switch-row">
          <span>
            <span className="field-label">Без сахара</span>
          </span>
          <input
            type="checkbox"
            className="switch"
            disabled={locked.has("sugarFree") || locked.has("sugar")}
            checked={form.sugarFree}
            onChange={(event) => update("sugarFree", event.target.checked)}
          />
        </label>
        <label className="switch-row">
          <span className="field-label">В избранное</span>
          <input
            type="checkbox"
            className="switch"
            checked={form.favorite}
            onChange={(event) => update("favorite", event.target.checked)}
          />
        </label>
      </div>

      <div className="form-group">
        <span className="field-label">Пищевая ценность (на банку)</span>
        <div className="number-grid">
          {NUMBER_FIELDS.map(({ name, label, unit }) => {
            const disabled =
              (name === "sugar" && form.sugarFree) || locked.has(name);
            return (
              <label key={name} className="field field-number">
                <span className="field-sublabel">
                  {label} {lockIcon(name)}
                </span>
                <span className="number-input">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="—"
                    disabled={disabled}
                    value={
                      name === "sugar" && form.sugarFree ? "0" : form[name]
                    }
                    onChange={(event) =>
                      update(name, event.target.value.replace(/[^\d.,]/g, ""))
                    }
                  />
                  <span className="number-unit">{unit}</span>
                </span>
              </label>
            );
          })}
        </div>
        <label className="field">
          <span className="field-sublabel">
            Состав (ингредиенты) {lockIcon("ingredients")}
          </span>
          <textarea
            rows={3}
            placeholder="Перепиши с банки, если хочешь"
            disabled={locked.has("ingredients")}
            value={form.ingredients ?? ""}
            onChange={(event) => update("ingredients", event.target.value)}
          />
        </label>
      </div>

      <div className="form-group">
        <label className="field">
          <span className="field-label">Когда впервые попробовал</span>
          <input
            type="date"
            max={today()}
            value={form.triedAt}
            onChange={(event) => update("triedAt", event.target.value)}
          />
        </label>

        <label className="field">
          <span className="field-label">Мои впечатления</span>
          <textarea
            rows={4}
            placeholder="Вкус, послевкусие, где купил, цена…"
            value={form.note}
            onChange={(event) => update("note", event.target.value)}
          />
        </label>
      </div>

      {error && <p className="form-error">{error}</p>}

      {catalogOpen && catalogMatch && (
        <ExternalItemSheet
          entry={catalogMatch}
          source={{ type: "catalog", catalogId: catalogMatch.id }}
          onClose={() => setCatalogOpen(false)}
          onAdded={(newId) => {
            localStorage.removeItem(DRAFT_KEY);
            navigate(`/product/${newId}`, { replace: true });
          }}
        />
      )}

      <div className="form-submit">
        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={photoBusy}
        >
          {isEdit ? "Сохранить" : "Добавить в коллекцию"}
        </button>
      </div>
    </form>
  );
}

// key сбрасывает состояние формы при переходе между /add и /edit/:id.
function Add() {
  const { id } = useParams();
  return <AddForm key={id ?? "new"} />;
}

export default Add;
