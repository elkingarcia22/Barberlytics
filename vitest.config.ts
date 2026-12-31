import path from "path";
import { defineConfig } from "vitest/config";

// Las horas de las pruebas son las de una barbería en Bogotá: en un servidor en UTC, tres fallaban por el huso.
process.env.TZ ??= "America/Bogota";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "server/**/*.test.ts", "api/**/*.test.ts"],
    exclude: ["e2e/**", "node_modules/**"],
    environment: "jsdom",
    // Una sola tanda grande a la vez en el computador, aunque la lancen varias copias.
    globalSetup: ["./scripts/vitest-turn.mjs"],
    setupFiles: ["./src/test/setup.ts"],
    globals: false,
    css: false,
    coverage: {
      provider: "v8",
      include: ["src/lib/**", "src/features/**", "src/themes/**", "src/app/**"],
      exclude: ["**/*.test.*", "**/index.ts"],
    },
  },
});
