import path from "path";
import react from "@vitejs/plugin-react";
import autoprefixer from "autoprefixer";
import tailwindcss from "tailwindcss";
import { defineConfig } from "vite";
import tailwindConfig from "./tailwind.config.js";

const src = path.resolve(import.meta.dirname, "src");
/** Lo que entra a la librería: sin la app, la doc ni los módulos, la hoja pesa mucho menos. */
const LIBRARY = ["components", "icons", "themes", "i18n", "embedded", "lib", "hooks"];

/** Vaho para otra app. No se corre directo: `npm run build:embedded` lo llama y arma el paquete. */
export default defineConfig({
  plugins: [react({ jsxImportSource: "@/embedded" })],
  publicDir: false,
  resolve: {
    alias: [
      { find: "@/lib/classScope", replacement: path.join(src, "embedded/classScope.ts") },
      { find: "@", replacement: src },
    ],
  },
  css: {
    postcss: {
      plugins: [
        tailwindcss({ ...tailwindConfig, content: LIBRARY.flatMap((dir) => [`${src}/${dir}/**/*.{ts,tsx}`, `!${src}/${dir}/**/*.test.{ts,tsx}`]) }),
        autoprefixer(),
      ],
    },
  },
  build: {
    outDir: "dist-embedded",
    emptyOutDir: true,
    cssCodeSplit: false,
    // La hoja se transforma después; minificar antes junta selectores que hay que tratar por separado.
    cssMinify: false,
    lib: { entry: path.join(src, "embedded/index.ts"), formats: ["es"], fileName: () => "index.js", cssFileName: "vaho" },
    rollupOptions: {
      external: (id) => !id.startsWith(".") && !id.startsWith("@/") && !path.isAbsolute(id),
      output: { preserveModules: true, preserveModulesRoot: "src", entryFileNames: "[name].js" },
    },
  },
});
