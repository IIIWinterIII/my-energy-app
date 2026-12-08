// Встроенная «База энергетиков»: из неё можно добавить в коллекцию то,
// что пробовал раньше, но не сфотографировал. Параметры из базы в карточке
// не редактируются; пустые поля (нет проверенных данных) можно заполнить самому.
//
// Состав указан на банку и только там, где данные проверены:
// у производителя или в открытой базе Open Food Facts. Остальное — "".
// Хочешь пополнить базу — просто добавь запись в CATALOG.

// art: цвета нарисованной банки [основной, вкус]. image — фото из сборки.
const BRANDS = {
  "Tornado energy": { aliases: "торнадо tornado", art: "#151515" },
  "Flash energy": { aliases: "флеш флэш flash up флеш ап", art: "#101010" },
  Adrenaline: { aliases: "адреналин адреналин раш rush", art: "#141414" },
  Gorilla: { aliases: "горилла", art: "#0f0f0f" },
  Burn: { aliases: "берн бёрн", art: "#121212" },
  "Red Bull": { aliases: "ред булл редбул редбулл", art: "#1d3c8f" },
  Monster: {
    aliases: "монстр монстер black monster блэк монстр",
    art: "#121212",
  },
  "Drive Me": { aliases: "драйв ми драйвми", art: "#181818" },
  Rockstar: { aliases: "рокстар", art: "#121212" },
  Hell: { aliases: "хелл хэлл", art: "#141414" },
};

const T = (volume, caffeine, taurine, sugar) => ({
  volume,
  caffeine,
  taurine,
  sugar,
});
const NONE = T("", "", "", "");

const CATALOG = [
  // ===== Tornado =====
  {
    brand: "Tornado energy",
    flavor: "Storm",
    flavorRu: "шторм",
    color: "#e10600",
    image: "asset:tornado-storm",
    ...T(450, "", "", ""),
  },
  {
    brand: "Tornado energy",
    flavor: "Iceberry",
    flavorRu: "ледяные ягоды",
    color: "#3aa0ff",
    image: "asset:Tornado-iceberry",
    ...T(450, "", "", ""),
  },
  {
    brand: "Tornado energy",
    flavor: "Lemoncake",
    flavorRu: "лимонный пирог",
    color: "#ffd400",
    image: "asset:Tornado-lemoncake",
    ...T(450, "", "", ""),
  },
  {
    brand: "Tornado energy",
    flavor: "Watermelon",
    flavorRu: "арбуз",
    color: "#ff3b5c",
    image: "asset:tornado-watermelon",
    ...T(450, "", "", ""),
  },
  {
    brand: "Tornado energy",
    flavor: "Battle",
    flavorRu: "баттл",
    color: "#7a2cff",
    ...T(450, "", "", ""),
  },

  // ===== Flash Up =====
  {
    brand: "Flash energy",
    flavor: "Original",
    flavorRu: "оригинальный",
    color: "#ffcc00",
    image: "asset:flash-original",
    ...T(450, "", "", ""),
  },
  {
    brand: "Flash energy",
    flavor: "Berry Mix",
    flavorRu: "ягодный микс",
    color: "#b0107a",
    image: "asset:flash-berry-mix",
    ...T(450, "", "", ""),
  },
  {
    brand: "Flash energy",
    flavor: "Blueberry Donut",
    flavorRu: "черничный пончик",
    color: "#4a5cff",
    ...T(450, "", "", ""),
  },
  {
    brand: "Flash energy",
    flavor: "Апельсиновый ритм",
    flavorRu: "апельсин orange",
    color: "#ff7a00",
    ...T(450, "", "", ""),
  },
  {
    brand: "Flash energy",
    flavor: "Zero Mode Peach Bilberry",
    flavorRu: "персик черника без сахара",
    color: "#ff9db0",
    sugarFree: true,
    ...T(450, "", "", 0),
  },

  // ===== Adrenaline =====
  {
    brand: "Adrenaline",
    flavor: "Rush",
    flavorRu: "раш классический",
    color: "#e3001b",
    ...T(449, "", "", 55),
  },
  {
    brand: "Adrenaline",
    flavor: "Extra",
    flavorRu: "экстра",
    color: "#ff6a00",
    image: "asset:Adrenaline-extra",
    ...NONE,
  },
  {
    brand: "Adrenaline",
    flavor: "Game Fuel",
    flavorRu: "гейм фьюел",
    color: "#00c853",
    ...NONE,
  },

  // ===== Gorilla =====
  {
    brand: "Gorilla",
    flavor: "Original",
    flavorRu: "оригинальный",
    color: "#ffb300",
    image: "asset:Gorilla_origanal",
    ...T(450, "", "", ""),
  },
  {
    brand: "Gorilla",
    flavor: "Orange",
    flavorRu: "апельсин",
    color: "#ff7a00",
    ...T(450, "", "", ""),
  },
  {
    brand: "Gorilla",
    flavor: "Watermelon & Melon",
    flavorRu: "арбуз дыня",
    color: "#ff4d6d",
    ...T(450, "", "", ""),
  },

  // ===== Burn =====
  {
    brand: "Burn",
    flavor: "Original",
    flavorRu: "оригинальный",
    color: "#ff3d00",
    ...NONE,
  },
  {
    brand: "Burn",
    flavor: "Apple Kiwi",
    flavorRu: "яблоко киви",
    color: "#7cc700",
    ...NONE,
  },

  // ===== Red Bull: 250 мл, кофеин 80 мг, таурин 1000 мг =====
  {
    brand: "Red Bull",
    flavor: "Energy Drink",
    flavorRu: "классический оригинальный",
    color: "#d71920",
    ...T(250, 80, 1000, 27),
  },
  {
    brand: "Red Bull",
    flavor: "Sugarfree",
    flavorRu: "без сахара",
    color: "#7cc7ff",
    sugarFree: true,
    ...T(250, 80, 1000, 0),
  },
  {
    brand: "Red Bull",
    flavor: "Red Edition",
    flavorRu: "арбуз watermelon",
    color: "#e4002b",
    ...T(250, 80, 1000, ""),
  },
  {
    brand: "Red Bull",
    flavor: "Blue Edition",
    flavorRu: "черника blueberry",
    color: "#1f5fd6",
    ...T(250, 80, 1000, ""),
  },
  {
    brand: "Red Bull",
    flavor: "Tropical Edition",
    flavorRu: "тропические фрукты",
    color: "#ffcd00",
    ...T(250, 80, 1000, ""),
  },
  {
    brand: "Red Bull",
    flavor: "White Edition",
    flavorRu: "кокос ягоды coconut berry",
    color: "#f2f2f2",
    ...T(250, 80, 1000, ""),
  },

  // ===== Monster: 500 мл =====
  {
    brand: "Monster",
    flavor: "Energy Original",
    flavorRu: "оригинальный зелёный",
    color: "#6cbe45",
    ...T(500, 160, "", 55),
  },
  {
    brand: "Monster",
    flavor: "Ultra White",
    flavorRu: "ультра белый без сахара",
    color: "#e8e8e8",
    sugarFree: true,
    ...T(500, 150, "", 0),
  },
  {
    brand: "Monster",
    flavor: "Ultra Paradise",
    flavorRu: "ультра парадайз без сахара",
    color: "#9be15d",
    sugarFree: true,
    ...T(500, 150, "", 0),
  },
  {
    brand: "Monster",
    flavor: "Mango Loco",
    flavorRu: "манго",
    color: "#1fa3ff",
    ...T(500, 160, "", ""),
  },
  {
    brand: "Monster",
    flavor: "Pipeline Punch",
    flavorRu: "пунш маракуйя гуава",
    color: "#ff6fa0",
    ...T(500, 160, "", ""),
  },

  // ===== Прочие =====
  {
    brand: "Drive Me",
    flavor: "Original",
    flavorRu: "оригинальный",
    color: "#ffcc00",
    ...T(449, "", "", ""),
  },
  {
    brand: "Rockstar",
    flavor: "Original",
    flavorRu: "оригинальный",
    color: "#ffcc00",
    ...NONE,
  },
  {
    brand: "Hell",
    flavor: "Classic",
    flavorRu: "классический",
    color: "#e30613",
    ...NONE,
  },
];

function slug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9а-яё]+/gi, "-")
    .replace(/^-|-$/g, "");
}

// Название как в стартовой коллекции: «Tornado energy Watermelon».
export const catalog = CATALOG.map((entry) => ({
  id: `cat-${slug(entry.brand)}-${slug(entry.flavor)}`,
  name: `${entry.brand} ${entry.flavor}`,
  brand: entry.brand,
  flavor: entry.flavor,
  flavorRu: entry.flavorRu ?? "",
  aliases: BRANDS[entry.brand]?.aliases ?? "",
  volume: entry.volume,
  caffeine: entry.caffeine,
  taurine: entry.taurine,
  sugar: entry.sugar,
  sugarFree: Boolean(entry.sugarFree),
  image:
    entry.image ??
    `art:${BRANDS[entry.brand]?.art ?? "#151515"}:${entry.color}`,
  description: entry.flavorRu
    ? `Вкус: ${entry.flavorRu.split(" ").slice(0, 3).join(" ")}`
    : "",
}));

export const catalogBrands = [...new Set(catalog.map((entry) => entry.brand))];

// Пара «бренд + вкус» для подсказок в форме — всегда реально существующая.
export function randomCatalogHint() {
  return catalog[Math.floor(Math.random() * catalog.length)];
}

// Поля, которые приходят из базы/чужой коллекции и блокируются, если заполнены.
export const SOURCE_FIELDS = [
  "name",
  "brand",
  "flavor",
  "volume",
  "caffeine",
  "taurine",
  "sugar",
  "sugarFree",
];

export function lockedFieldsOf(entry) {
  return SOURCE_FIELDS.filter((field) =>
    field === "sugarFree"
      ? entry.sugarFree === true
      : entry[field] !== "" && entry[field] != null,
  );
}
