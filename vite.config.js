import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      devOptions: {
        enabled: true,
      },
      manifest: {
        name: "Energy App",
        short_name: "EnergyApp",
        description: "Приложение для топов энергетиков",
        theme_color: "#000000",
        background_color: "#000000",
        display: "standalone",
        icons: [
          // {
          //   src: "/icon-192x192.png",
          //   sizes: "192x192",
          //   type: "image/png",
          // },
          // {
          //   src: "/icon-512x512.png",
          //   sizes: "512x512",
          //   type: "image/png",
          // },
        ],
      },
    }),
  ],
});
