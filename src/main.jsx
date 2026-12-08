import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter as Router } from "react-router-dom";

import "./styles/global.scss";
import App from "./App.jsx";
import CollectionProvider from "./store/CollectionProvider.jsx";
import ToastProvider from "./components_global/toast/ToastProvider.jsx";

// Service worker (офлайн-режим) регистрирует vite-plugin-pwa автоматически — только в сборке.
//
// В режиме разработки SW не нужен. Старая версия проекта включала его и при
// `npm run dev`, и он мог остаться в браузере: подсовывает старый index.html
// (без иконки вкладки, с заголовком «Vite + React»). Удаляем его и его кэш один раз.
// Данные коллекции лежат в IndexedDB — их это не затрагивает.
if (import.meta.env.DEV && "serviceWorker" in navigator) {
  navigator.serviceWorker.getRegistrations().then(async (registrations) => {
    if (registrations.length === 0) return;
    await Promise.all(
      registrations.map((registration) => registration.unregister()),
    );
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    }
    window.location.reload();
  });
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Router>
      <CollectionProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </CollectionProvider>
    </Router>
  </StrictMode>,
);
