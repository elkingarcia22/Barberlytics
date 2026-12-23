import { chromium, type FullConfig } from "@playwright/test";

const COMPILE_MS = 180_000;

/** Abre la app una vez: la primera visita la compila entera, y ese minuto se comía el tiempo de las primeras pruebas. */
export default async function warmUp(config: FullConfig) {
  const browser = await chromium.launch();
  try {
    await (await browser.newPage()).goto(`${config.projects[0].use.baseURL}/piezas`, { timeout: COMPILE_MS });
  } finally {
    await browser.close();
  }
}
