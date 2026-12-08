import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter as Router } from "react-router-dom";

import "./styles/global.scss";
import App from "./App.jsx";
import CollectionProvider from "./store/CollectionProvider.jsx";
import ToastProvider from "./components_global/toast/ToastProvider.jsx";

// Service worker (офлайн-режим) регистрирует vite-plugin-pwa автоматически.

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
