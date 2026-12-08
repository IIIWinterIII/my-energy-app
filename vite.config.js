import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Относительные пути: сборка работает и на GitHub Pages (/my-energy-app/), и в корне домена.
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "favicon.ico",
        "favicon-32.png",
        "favicon-16.png",
        "apple-touch-icon.png",
      ],
      devOptions: {
        enabled: false,
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,webp,ico}"],
        // ?v=2 у иконок — сброс кэша браузера; для офлайн-кэша это тот же файл.
        ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^v$/],
        runtimeCaching: [
          {
            // Фото, сохранённые ссылкой на чужой сайт, — кэшируем, чтобы были видны офлайн.
            urlPattern: ({ request, sameOrigin }) =>
              request.destination === "image" && !sameOrigin,
            handler: "CacheFirst",
            options: {
              cacheName: "external-images",
              cacheableResponse: { statuses: [0, 200] },
              expiration: {
                maxEntries: 150,
                maxAgeSeconds: 60 * 60 * 24 * 365,
                purgeOnQuotaError: true,
              },
            },
          },
        ],
      },
      manifest: {
        name: "Энергетики — моя коллекция",
        short_name: "Энергетики",
        description: "Карманная коллекция энергетиков, которые я пробовал",
        lang: "ru",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "portrait",
        theme_color: "#0e0f11",
        background_color: "#0e0f11",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
    }),
  ],
});
