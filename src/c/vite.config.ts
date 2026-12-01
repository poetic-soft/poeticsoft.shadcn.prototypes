import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  root: import.meta.dirname,
  base: "/prototipo/c/",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../../apps/c",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "main.js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: (asset) =>
          asset.name?.endsWith(".css") ? "main.css" : "assets/[name]-[hash][extname]",
      },
    },
  },
});
