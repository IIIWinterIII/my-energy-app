import { useEffect, useState } from "react";

import { resolveImage } from "../dataEnergy";
import { artFromText, parseArt } from "../utils/canArt";

// Определяет «цвет банки» по фото — им подсвечиваются карточки.
// Считается один раз на картинку и кэшируется в памяти.

const cache = new Map();

function extractColor(src) {
  return new Promise((resolve) => {
    const img = new Image();
    if (/^https?:/.test(src) && !src.startsWith(location.origin))
      img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        let r = 0,
          g = 0,
          b = 0,
          total = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] < 128) continue; // прозрачный фон
          const max = Math.max(data[i], data[i + 1], data[i + 2]);
          const min = Math.min(data[i], data[i + 1], data[i + 2]);
          // Насыщенные пиксели важнее серых/белых/чёрных.
          const weight = ((max - min) / 255) ** 2 + 0.02;
          r += data[i] * weight;
          g += data[i + 1] * weight;
          b += data[i + 2] * weight;
          total += weight;
        }
        resolve(
          total
            ? `rgb(${Math.round(r / total)} ${Math.round(g / total)} ${Math.round(b / total)})`
            : null,
        );
      } catch {
        resolve(null); // картинка с чужого сайта без CORS
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function useImageColor(src) {
  const [color, setColor] = useState(() =>
    src ? (cache.get(src) ?? null) : null,
  );

  useEffect(() => {
    if (!src) {
      setColor(null);
      return undefined;
    }
    if (cache.has(src)) {
      setColor(cache.get(src));
      return undefined;
    }
    let cancelled = false;
    extractColor(src).then((value) => {
      cache.set(src, value);
      if (!cancelled) setColor(value);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  return color;
}

// Цвет для записи коллекции: у нарисованной банки он известен сразу.
export function useCanColor(image, brand = "") {
  const art = parseArt(image) ?? (!image ? artFromText(brand) : null);
  const photoColor = useImageColor(art ? null : resolveImage(image));
  return art ? art.accent : photoColor;
}
