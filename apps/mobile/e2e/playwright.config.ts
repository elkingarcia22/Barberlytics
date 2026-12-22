import { defineConfig, devices } from "@playwright/test";

// Los gestos de la app, con el dedo, en Expo para web. Solo en local: `npm run e2e` (Playwright es el
// de la raíz del repo). Puerto propio para no chocar con un `expo start` abierto.
const PORT = 8094;

export default defineConfig({
  testDir: ".",
  fullyParallel: true,
  workers: 3,
  timeout: 40_000,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npx expo start --web --port ${PORT}`,
    cwd: "..",
    env: { CI: "1" },
    url: `http://localhost:${PORT}`,
    timeout: 90_000,
    reuseExistingServer: false,
  },
});
