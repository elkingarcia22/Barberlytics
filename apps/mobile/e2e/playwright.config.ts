import { defineConfig, devices } from "@playwright/test";

// Los gestos de la app, con el dedo, en Expo para web. Solo en local: `npm run e2e` (Playwright es el
// de la raíz del repo). Puerto propio para no chocar con un `expo start` abierto.
// Con otra sesión probando a la vez: `E2E_PORT=8104 E2E_API_PORT=8805 npm run e2e`.
const PORT = Number(process.env.E2E_PORT ?? 8094);
// Las pantallas piden datos al backend de demo, también en su propio puerto.
const API_PORT = Number(process.env.E2E_API_PORT ?? 8795);

export default defineConfig({
  testDir: ".",
  globalSetup: "./warmUp.ts",
  fullyParallel: true,
  workers: 3,
  timeout: 40_000,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, locale: "es-CO", baseURL: `http://localhost:${PORT}` },
  webServer: [
  { command: "node scripts/api.mjs", cwd: "..", env: { PORT: String(API_PORT) }, port: API_PORT, timeout: 180_000, reuseExistingServer: false },
  {
    command: `npx expo start --web --port ${PORT}`,
    cwd: "..",
    env: { CI: "1", EXPO_PUBLIC_API_URL: `http://localhost:${API_PORT}/api` },
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    reuseExistingServer: false,
  },
  ],
});
