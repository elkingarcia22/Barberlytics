import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const dist = path.resolve(import.meta.dirname, "../dist-embedded");

export default defineConfig({
  root: path.resolve(import.meta.dirname, "host"),
  plugins: [react()],
  // Sin el PostCSS del repo: la hoja del paquete se prueba como la recibe quien lo instala.
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: [
      { find: "@barberlytics/vaho/styles.css", replacement: path.join(dist, "vaho.css") },
      { find: "@barberlytics/vaho", replacement: path.join(dist, "embedded/index.js") },
    ],
  },
  build: { outDir: path.resolve(import.meta.dirname, "../node_modules/.tmp/e2e-embedded"), emptyOutDir: true, target: "es2022" },
});
