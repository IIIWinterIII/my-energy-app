export const SORT_OPTIONS = [
  { id: "recent", label: "Сначала новые" },
  { id: "rating", label: "По оценке" },
  { id: "name", label: "По названию" },
  { id: "drunk", label: "Чаще пью" },
];

const collator = new Intl.Collator("ru", {
  sensitivity: "base",
  numeric: true,
});

export function normalizeText(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .trim();
}

// Каждое слово запроса должно встретиться в названии, бренде, вкусе или заметке:
// «торн арбуз» найдёт «Tornado energy Watermelon», если в заметке есть «арбуз».
export function matchesQuery(item, query) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalizeText(
    [
      item.name,
      item.brand,
      item.flavor,
      item.note,
      item.description,
      item.flavorRu,
      item.aliases,
    ].join(" "),
  );
  return words.every((word) => haystack.includes(word));
}

export function sortItems(items, sort) {
  const sorted = [...items];
  switch (sort) {
    case "rating":
      return sorted.sort(
        (a, b) => b.rating - a.rating || collator.compare(a.name, b.name),
      );
    case "name":
      return sorted.sort((a, b) => collator.compare(a.name, b.name));
    case "drunk":
      return sorted.sort(
        (a, b) =>
          (b.timesDrunk || 0) - (a.timesDrunk || 0) || b.rating - a.rating,
      );
    default:
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
  }
}

export function getBrands(items) {
  const counts = new Map();
  items.forEach(({ brand }) => {
    if (brand) counts.set(brand, (counts.get(brand) || 0) + 1);
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0]))
    .map(([brand]) => brand);
}

export function pluralize(count, [one, few, many]) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export const CANS = ["банка", "банки", "банок"];

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
