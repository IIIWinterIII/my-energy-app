import { compressImage } from "./image";
import { catalog } from "../data/catalog";
import { matchesQuery, normalizeText } from "./collection";

// Поиск фото в открытой базе продуктов Open Food Facts (бесплатно, без ключа).
// Фото там выложены под лицензией CC BY-SA.
//
// Почему несколько запросов: база большая и «шумная» (Tornado — это ещё и батончик),
// а русских энергетиков в ней мало и названия записаны по-разному. Поэтому
// параллельно ищем точно, по бренду, широко и без фильтра, а потом ранжируем сами.
const OFF_SEARCH = "https://search.openfoodfacts.org/search";
const FIELDS =
  "code,product_name,brands,image_front_url,image_front_small_url,quantity";
const ENERGY = 'categories:"en:energy-drinks"';

const TRANSLIT = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

// Частые русские написания → как это обычно записано на банке.
const KNOWN_WORDS = {
  торнадо: "tornado",
  флеш: "flash",
  флэш: "flash",
  адреналин: "adrenaline",
  горилла: "gorilla",
  берн: "burn",
  бёрн: "burn",
  монстр: "monster",
  монстер: "monster",
  ред: "red",
  булл: "bull",
  редбул: "red bull",
  редбулл: "red bull",
  драйв: "drive",
  рокстар: "rockstar",
  хелл: "hell",
  арбуз: "watermelon",
  манго: "mango",
  вишня: "cherry",
  яблоко: "apple",
  апельсин: "orange",
  лимон: "lemon",
  ягоды: "berry",
  ягодный: "berry",
  черника: "blueberry",
  малина: "raspberry",
  клубника: "strawberry",
  кокос: "coconut",
  персик: "peach",
  ананас: "pineapple",
  оригинал: "original",
  оригинальный: "original",
  ультра: "ultra",
  зеро: "zero",
  без: "",
  сахара: "",
};

const STOP_WORDS = new Set([
  "energy",
  "энергетик",
  "энергетический",
  "напиток",
  "drink",
  "энерджи",
  "банка",
]);

function cleanBrand(brands) {
  const first = Array.isArray(brands) ? brands[0] : brands;
  return String(first ?? "")
    .replace(/^[a-z]{2}:/, "")
    .replace(/-/g, " ");
}

function translit(word) {
  if (KNOWN_WORDS[word] !== undefined) return KNOWN_WORDS[word];
  return [...word].map((char) => TRANSLIT[char] ?? char).join("");
}

// Слова запроса: очищенные от спецсимволов поиска, плюс латинские варианты.
export function buildSearchTerms(query) {
  const raw = normalizeText(query)
    .replace(/[+\-&|!(){}[\]^"~*?:\\/.,]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1);

  const latin = new Set();
  raw.forEach((word) => {
    const variant = /[а-я]/.test(word) ? translit(word) : word;
    variant
      .split(" ")
      .filter((w) => w.length > 1)
      .forEach((w) => latin.add(w));
  });

  // Нашлось в нашей базе («торнадо арбуз») — добавим точное английское название.
  const matched = catalog
    .filter((entry) => matchesQuery(entry, query))
    .slice(0, 2);
  matched.forEach((entry) =>
    normalizeText(entry.name)
      .split(/\s+/)
      .forEach((w) => latin.add(w)),
  );

  const words = [...latin].filter((word) => !STOP_WORDS.has(word));
  // Бренд — самое важное слово: результаты без него опускаем вниз.
  const brand = matched[0]
    ? normalizeText(matched[0].brand).split(/\s+/)[0]
    : words[0];
  return { raw: raw.filter((w) => !STOP_WORDS.has(w)), words, brand };
}

async function searchOnce(q, signal, tag) {
  const url = `${OFF_SEARCH}?q=${encodeURIComponent(q)}&page_size=30&fields=${FIELDS}`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  return (data.hits ?? [])
    .filter((hit) => hit.image_front_url)
    .map((hit) => ({
      id: hit.code,
      title: hit.product_name || "Без названия",
      brand: cleanBrand(hit.brands),
      quantity: hit.quantity ?? "",
      thumb: hit.image_front_small_url || hit.image_front_url,
      full: hit.image_front_url,
      tags: new Set([tag]),
    }));
}

const fuzzy = (word) => (word.length >= 5 ? `${word}~` : word);

export async function searchProductPhotos(query, signal) {
  const { raw, words, brand } = buildSearchTerms(query);
  if (words.length === 0 && raw.length === 0) return [];

  const queries = [];
  if (words.length) {
    queries.push([`${words.map(fuzzy).join(" AND ")} AND ${ENERGY}`, "strict"]);
    queries.push([`${fuzzy(words[0])} AND ${ENERGY}`, "energy"]);
    if (words.length > 1)
      queries.push([`(${words.join(" OR ")}) AND ${ENERGY}`, "energy"]);
    queries.push([words.join(" "), "plain"]);
  }
  // Русские названия в базе тоже встречаются («Энергетик Торнадо…»).
  if (raw.some((word) => /[а-я]/.test(word)))
    queries.push([raw.join(" "), "plain"]);

  const settled = await Promise.allSettled(
    queries.map(([q, tag]) => searchOnce(q, signal, tag)),
  );
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  if (settled.every((result) => result.status === "rejected"))
    throw settled[0].reason;

  const byId = new Map();
  settled.forEach((result) => {
    if (result.status !== "fulfilled") return;
    result.value.forEach((hit) => {
      const existing = byId.get(hit.id);
      if (existing) hit.tags.forEach((tag) => existing.tags.add(tag));
      else byId.set(hit.id, hit);
    });
  });

  // Ранжирование: совпадения слов в названии и бренде + бонус за категорию «энергетики».
  const terms = [...new Set([...words, ...raw])];
  const scored = [...byId.values()].map((hit) => {
    const haystack = normalizeText(`${hit.title} ${hit.brand}`);
    let score = 0;
    terms.forEach((term) => {
      if (haystack.includes(term)) score += 3;
      else if (term.length >= 5 && haystack.includes(term.slice(0, 4)))
        score += 1;
    });
    if (hit.tags.has("strict")) score += 4;
    if (hit.tags.has("energy")) score += 2;
    if (brand) score += haystack.includes(brand) ? 6 : -4;
    // Без фильтра по категории попадается всё подряд (соусы, батончики) — оставляем
    // только то, что явно похоже на энергетик.
    const isEnergy =
      hit.tags.has("strict") ||
      hit.tags.has("energy") ||
      /energ|энерг/.test(haystack);
    return { hit, score: isEnergy ? score : -1 };
  });

  return scored
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ hit }) => {
      const { tags, ...rest } = hit;
      void tags;
      return rest;
    });
}

function canDisplay(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
}

// Загружает картинку по ссылке.
// Сначала пытаемся скачать и сжать — тогда фото хранится в приложении и видно офлайн.
// Если сайт запрещает скачивание (CORS), сохраняем саму ссылку: картинка
// показывается, а service worker кэширует её для офлайна.
export async function importImageFromUrl(rawUrl) {
  const url = rawUrl.trim();
  if (!/^(https?:|data:image\/)/i.test(url)) {
    throw new Error("Нужна ссылка, начинающаяся с http:// или https://");
  }

  try {
    const response = await fetch(url, { mode: "cors" });
    if (!response.ok) throw new Error();
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) throw new Error();
    return { image: await compressImage(blob), stored: "local" };
  } catch {
    if (url.startsWith("data:"))
      throw new Error("Не удалось прочитать картинку");
    if (await canDisplay(url)) return { image: url, stored: "link" };
    throw new Error(
      "По этой ссылке нет картинки. Нужна ссылка именно на изображение",
    );
  }
}

export function webSearchLinks(query) {
  const q = encodeURIComponent(`${query} энергетик банка`.trim());
  return [
    {
      id: "yandex",
      label: "Яндекс Картинки",
      url: `https://yandex.ru/images/search?text=${q}`,
    },
    {
      id: "google",
      label: "Google Картинки",
      url: `https://www.google.com/search?tbm=isch&q=${q}`,
    },
  ];
}
