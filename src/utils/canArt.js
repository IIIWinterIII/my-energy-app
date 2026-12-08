// Цвета нарисованной банки: "art:<основной>:<вкус>" в поле image.

export function parseArt(image) {
  if (!image?.startsWith("art:")) return null;
  const [, base, accent] = image.split(":");
  return { base, accent };
}

// Цвета для записи без фото: стабильно выводятся из названия бренда.
export function artFromText(text) {
  let hash = 0;
  for (const char of String(text)) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  const hue = Math.abs(hash) % 360;
  return { base: "#151515", accent: `hsl(${hue} 85% 58%)` };
}
