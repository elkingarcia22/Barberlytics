import { defineConfig, devices } from "@playwright/test";

const PORT = 5199;

/** Vaho dentro de otra app (`npm run e2e:embedded`). Prueba el paquete ya construido: antes, `npm run build:embedded`. */
export default defineConfig({
  testDir: "./e2e-embedded",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}`, locale: "es-CO", contextOptions: { reducedMotion: "reduce" } },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx vite build --config e2e-embedded/vite.config.ts --logLevel error && npx vite preview --config e2e-embedded/vite.config.ts --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
