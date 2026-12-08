// Встроенная «База энергетиков»: из неё можно добавить в коллекцию то,
// что пробовал раньше, но не сфотографировал. Параметры из базы в карточке
// не редактируются; пустые поля (нет данных) можно заполнить самому.
//
// Сами данные — в catalog.json, чтобы базу было удобно пополнять без знания кода.
// Как добавить энергетик — см. README, раздел «Как пополнить базу».
import data from "./catalog.json";

// Параметры напитка. Значения храним НА БАНКУ; на 100 мл приложение считает само.
// core — показываются всегда (пустые как «—»), остальные — только если заполнены.
export const NUTRITION_FIELDS = [
  { field: "volume", label: "Объём", unit: "мл", core: true },
  { field: "caffeine", label: "Кофеин", unit: "мг", core: true },
  { field: "taurine", label: "Таурин", unit: "мг", core: true },
  { field: "sugar", label: "Сахар", unit: "г", core: true },
  { field: "carbs", label: "Углеводы", unit: "г" },
  { field: "kcal", label: "Энергия", unit: "ккал" },
];

function slug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-|-$/g, "");
}

const value = (v) => (v === undefined || v === null ? "" : v);

// Название как в коллекции: «Gorilla Original».
export const catalog = data.drinks.map((entry) => {
  const brandInfo = data.brands[entry.brand] ?? {};
  return {
    id: `cat-${slug(entry.brand)}-${slug(entry.flavor)}`,
    name: `${entry.brand} ${entry.flavor}`,
    brand: entry.brand,
    flavor: entry.flavor,
    flavorRu: entry.flavorRu ?? "",
    aliases: brandInfo.aliases ?? "",
    ...Object.fromEntries(
      NUTRITION_FIELDS.map(({ field }) => [field, value(entry[field])]),
    ),
    sugarFree: Boolean(entry.sugarFree),
    image:
      entry.image ??
      `art:${brandInfo.art ?? "#151515"}:${entry.color ?? "#b8ff3c"}`,
    description: entry.description ?? "",
    highlights: Array.isArray(entry.highlights) ? entry.highlights : [],
    ingredients: entry.ingredients ?? "",
  };
});

export const catalogBrands = [...new Set(catalog.map((entry) => entry.brand))];

// Пара «бренд + вкус» для подсказок в форме — всегда реально существующая.
// Берётся из базы и из своей коллекции, чтобы подсказки менялись, даже когда база маленькая.
export function randomCatalogHint(items = []) {
  const pool = [
    ...catalog,
    ...items.filter((item) => item.brand && item.flavor),
  ];
  return pool[Math.floor(Math.random() * pool.length)];
}

// Поля, которые приходят из базы/чужой коллекции и блокируются, если заполнены.
export const SOURCE_FIELDS = [
  "name",
  "brand",
  "flavor",
  ...NUTRITION_FIELDS.map(({ field }) => field),
  "sugarFree",
  "ingredients",
];

export function lockedFieldsOf(entry) {
  return SOURCE_FIELDS.filter((field) =>
    field === "sugarFree"
      ? entry.sugarFree === true
      : entry[field] !== "" && entry[field] != null,
  );
}

// «На 100 мл» из значения на банку.
export function per100(amount, volume) {
  if (amount === "" || amount == null || !volume) return null;
  const result = (Number(amount) / Number(volume)) * 100;
  return Number.isFinite(result) ? Math.round(result * 10) / 10 : null;
}
