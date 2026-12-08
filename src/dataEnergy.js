// Стартовая коллекция: попадает в хранилище только при самом первом запуске.
// Дальше все изменения (оценки, избранное, удаление) живут в IndexedDB.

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

const base = {
  volume: 500,
  caffeine: 160,
  taurine: 60,
  sugar: 54,
  description: "Классический энергетик с богатым вкусом и бодрящим эффектом.",
  note: "",
  timesDrunk: 1,
  triedAt: "",
};

const seed = [
  {
    name: "Adrenaline Extra",
    brand: "Adrenaline",
    flavor: "Extra",
    image: "Adrenaline-extra",
    sugarFree: false,
    favorite: false,
    rating: 4,
  },
  {
    name: "Flash energy Berry Mix",
    brand: "Flash energy",
    flavor: "Berry Mix",
    image: "flash-berry-mix",
    sugarFree: false,
    favorite: false,
    rating: 4,
  },
  {
    name: "Flash energy Original",
    brand: "Flash energy",
    flavor: "Original",
    image: "flash-original",
    sugarFree: true,
    favorite: true,
    rating: 5,
  },
  {
    name: "Gorilla Original",
    brand: "Gorilla",
    flavor: "Original",
    image: "Gorilla_origanal",
    sugarFree: false,
    favorite: false,
    rating: 3,
  },
  {
    name: "Tornado energy Iceberry",
    brand: "Tornado energy",
    flavor: "Iceberry",
    image: "Tornado-iceberry",
    sugarFree: true,
    favorite: true,
    rating: 5,
  },
  {
    name: "Tornado energy Lemoncake",
    brand: "Tornado energy",
    flavor: "Lemoncake",
    image: "Tornado-lemoncake",
    sugarFree: false,
    favorite: false,
    rating: 3,
  },
  {
    name: "Tornado energy Storm",
    brand: "Tornado energy",
    flavor: "Storm",
    image: "tornado-storm",
    sugarFree: true,
    favorite: false,
    rating: 4,
  },
  {
    name: "Tornado energy Watermelon",
    brand: "Tornado energy",
    flavor: "Watermelon",
    image: "tornado-watermelon",
    sugarFree: true,
    favorite: false,
    rating: 4,
  },
];

export function createSeedItems() {
  const now = Date.now();
  return seed.map((item, index) => ({
    ...base,
    ...item,
    id: `seed-${index + 1}`,
    image: `asset:${item.image}`,
    sugar: item.sugarFree ? 0 : base.sugar,
    createdAt: now - (seed.length - index) * 1000,
    updatedAt: now,
  }));
}
