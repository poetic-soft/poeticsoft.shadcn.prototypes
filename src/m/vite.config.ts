import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  root: import.meta.dirname,
  base: "/prototipo/m/",
  plugins: [react(), tailwindcss()],
  build: {
    outDir: "../../apps/m",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: "assets/main-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]",
      },
    },
  },
});
