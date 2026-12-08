// Внешний вид: тема, акцент, цвет текста, масштаб интерфейса.
// Итог пишется атрибутами и CSS-переменными на <html>, а ещё кэшируется
// в localStorage: маленький скрипт в index.html применяет его до отрисовки,
// чтобы при запуске не мигала тёмная тема вместо светлой.

export const APPEARANCE_CACHE_KEY = "energy-collection:appearance";

export const THEMES = [
  { id: "system", label: "Как в системе" },
  { id: "dark", label: "Тёмная", swatch: ["#0e0f11", "#202327"] },
  { id: "amoled", label: "Чёрная", swatch: ["#000000", "#17181b"] },
  { id: "midnight", label: "Ночная", swatch: ["#0b1020", "#1a2440"] },
  { id: "light", label: "Светлая", swatch: ["#f3f4f6", "#ffffff"] },
];

const THEME_BG = {
  dark: "#0e0f11",
  amoled: "#000000",
  midnight: "#0b1020",
  light: "#f3f4f6",
};

export const ACCENTS = [
  { id: "lime", label: "Лайм", color: "#b8ff3c", ink: "#11160a" },
  { id: "cyan", label: "Бирюза", color: "#3ce1ff", ink: "#04171c" },
  { id: "yellow", label: "Жёлтый", color: "#ffd93c", ink: "#1c1700" },
  { id: "orange", label: "Оранжевый", color: "#ff8a1f", ink: "#1c0d00" },
  { id: "red", label: "Красный", color: "#ff4d4d", ink: "#ffffff" },
  { id: "pink", label: "Розовый", color: "#ff4fa3", ink: "#ffffff" },
  { id: "violet", label: "Фиолетовый", color: "#9b7bff", ink: "#ffffff" },
];

// Для каждого тона — вариант для тёмных и для светлой темы.
export const TEXT_COLORS = [
  { id: "default", label: "Обычный", dark: null, light: null },
  { id: "soft", label: "Мягкий", dark: "#c9ccd1", light: "#454a52" },
  { id: "warm", label: "Тёплый", dark: "#f5e6cc", light: "#3d2a12" },
  { id: "cool", label: "Холодный", dark: "#d6e6ff", light: "#13294a" },
  { id: "mint", label: "Мятный", dark: "#cffff0", light: "#0d3a2b" },
];

export const UI_SCALES = [
  { id: 0.9, label: "Компактный" },
  { id: 1, label: "Обычный" },
  { id: 1.125, label: "Крупный" },
  { id: 1.25, label: "Очень крупный" },
];

export const DEFAULT_APPEARANCE = {
  theme: "dark",
  accent: "lime",
  textColor: "default",
  uiScale: 1,
  gridDense: false,
  haptics: true,
  animations: true,
};

export function resolveTheme(theme) {
  if (theme !== "system") return theme;
  return window.matchMedia?.("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function resolveTextColor(textColor, isLight) {
  if (!textColor || textColor === "default") return null;
  if (textColor.startsWith("#")) return textColor;
  const preset = TEXT_COLORS.find((tone) => tone.id === textColor);
  return preset ? (isLight ? preset.light : preset.dark) : null;
}

let hapticsEnabled = true;

// Короткая вибрация (Android). На iOS вибрации из браузера нет — просто ничего не произойдёт.
export function haptic(ms = 10) {
  if (hapticsEnabled) navigator.vibrate?.(ms);
}

export function computeAppearance(settings) {
  const theme = resolveTheme(settings.theme);
  const isLight = theme === "light";
  const accent = ACCENTS.find((a) => a.id === settings.accent) ?? ACCENTS[0];
  const text = resolveTextColor(settings.textColor, isLight);

  return {
    attrs: {
      "data-theme": theme,
      "data-motion": settings.animations === false ? "reduce" : "full",
      "data-grid": settings.gridDense ? "dense" : "normal",
    },
    vars: {
      "--accent": accent.color,
      "--accent-ink": accent.ink,
      ...(text ? { "--text": text } : {}),
    },
    fontSize: `${(Number(settings.uiScale) || 1) * 100}%`,
    bg: THEME_BG[theme],
  };
}

export function applyAppearance(settings) {
  hapticsEnabled = settings.haptics !== false;
  const appearance = computeAppearance(settings);
  const root = document.documentElement;

  Object.entries(appearance.attrs).forEach(([name, value]) =>
    root.setAttribute(name, value),
  );
  root.style.removeProperty("--text");
  Object.entries(appearance.vars).forEach(([name, value]) =>
    root.style.setProperty(name, value),
  );
  root.style.fontSize = appearance.fontSize;
  root.style.colorScheme =
    appearance.attrs["data-theme"] === "light" ? "light" : "dark";
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", appearance.bg);

  try {
    localStorage.setItem(APPEARANCE_CACHE_KEY, JSON.stringify(appearance));
  } catch {
    // не критично
  }
}
