import { useEffect, useState } from "react";

// Как useState, но значение переживает уход со страницы и возврат «Назад»
// (поиск и фильтры на главной не сбрасываются после просмотра карточки).
export function useSessionState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = sessionStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
      // приватный режим — просто не запоминаем
    }
  }, [key, value]);

  return [value, setValue];
}
