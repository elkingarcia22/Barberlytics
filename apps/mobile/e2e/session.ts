import { expect, type Page } from "@playwright/test";

export const API_URL = `http://localhost:${process.env.E2E_API_PORT ?? 8795}/api`;
const FIRST = { timeout: 30_000 };

/** Las cuentas del backend de demo (`src/mocks/db.ts`). Todas entran con el mismo código. */
export const OWNER = "3001234567";
export const ADMIN = "3007654321";
export const FRONT_DESK = "3005550103";
export const COMMISSION_BARBER = "3005550104";
export const RENT_BARBER = "3005550130";
export const DEMO_CODE = "246810";

export async function askForCode(page: Page, phone: string) {
  await page.goto("/");
  await page.getByLabel("Celular").first().fill(phone, FIRST);
  await page.getByRole("button", { name: "Enviarme el código" }).click();
  await expect(page.getByRole("heading", { name: "Escribe el código" })).toBeVisible();
}

/**
 * Abre la app con la sesión ya guardada en la pestaña. Pedir el código cada vez chocaría con el límite de códigos por
 * número, que el backend de demo también tiene; entrar con el dedo lo prueba `session.spec.ts`.
 */
export async function signIn(page: Page, phone = OWNER) {
  const response = await page.request.post(`${API_URL}/auth/otp/verify`, { data: { phone: `+57${phone}`, code: DEMO_CODE } });
  const { accessToken, user } = await response.json();
  await page.goto("/piezas");
  await page.evaluate(([token, person]) => {
    sessionStorage.setItem("vaho.sesion.token", token);
    sessionStorage.setItem("vaho.sesion.persona", person);
  }, [accessToken, JSON.stringify({ ...user, avatarUrl: null })]);
}
