import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/postcss";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const release = "20260907-20";

export default defineConfig({
  resolve: { alias: { tailwindcss: fileURLToPath(new URL("./node_modules/tailwindcss/index.css", import.meta.url)) } },
  css: { postcss: { plugins: [tailwind()] } },
  root: "pages",
  base: "/good-word-party-game/",
  plugins: [
    react(),
    {
      name: "release-cache-buster",
      enforce: "post",
      transformIndexHtml(html) {
        return html
          .replace("/assets/game.js", `/assets/game.js?v=${release}`)
          .replace("/assets/game.css", `/assets/game.css?v=${release}`);
      },
    },
  ],
  build: {
    outDir: "../pages-dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "assets/game.js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: (assetInfo) => assetInfo.names?.some((name) => name.endsWith(".css")) ? "assets/game.css" : "assets/[name][extname]",
      },
    },
  },
});
