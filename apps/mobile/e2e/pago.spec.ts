import { expect, test, type Page } from "@playwright/test";

import { COMMISSION_BARBER, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(500);

async function openPay(page: Page, phone: string) {
  await signIn(page, phone);
  await page.goto("/pago");
  await expect(page.getByTestId("pago-total")).toBeVisible(FIRST);
  await settle(page);
}

/** «−US$ 1.234,5» → -1234.5 */
const numberOf = (text: string) => Number(text.replace(/[^\d,−-]/g, "").replace("−", "-").replace(",", "."));

test("por comisión: la cifra es la suma de sus líneas y cada servicio abre su cita", async ({ page }, info) => {
  await openPay(page, COMMISSION_BARBER);
  await page.screenshot({ path: info.outputPath("pago.png") });
  await page.getByRole("button", { name: "Ciclo anterior" }).click();
  await settle(page);
  const card = page.getByTestId("pago-total");
  await expect(card).toBeVisible();
  const amounts = ((await card.innerText()).match(/[−-]?US\$\s?[\d.,]+/g) ?? []).map(numberOf);
  expect(amounts.length).toBeGreaterThan(1);
  const [total = 0, ...parts] = amounts;
  expect(Math.abs(parts.reduce((sum, value) => sum + value, 0) - total)).toBeLessThan(parts.length + 0.01);
  await page.screenshot({ path: info.outputPath("anterior.png") });
  await page.getByRole("button", { name: /%, US\$/ }).first().click();
  await expect(page).toHaveURL(/agenda/);
});

test("con renta: cómo va con la barbería, lo que le queda y su estado de cuenta", async ({ page }, info) => {
  await openPay(page, RENT_BARBER);
  await expect(page.getByTestId("pago-ganancia")).toBeVisible();
  await page.screenshot({ path: info.outputPath("negocio.png") });
  await page.getByRole("button", { name: /^Estado de cuenta/ }).click();
  await expect(page.getByTestId("estado-saldo")).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("estado.png") });
});

test("algo no cuadra: se cuenta, queda en la lista y no se repite", async ({ page }, info) => {
  await openPay(page, COMMISSION_BARBER);
  const report = async () => {
    // En el navegador las pestañas van arriba y tapan la cabecera: el toque va directo al botón.
    await page.getByRole("button", { name: "Más acciones" }).last().dispatchEvent("click");
    await page.getByRole("button", { name: /no cuadra/i }).last().click();
    await page.getByTestId("reclamo-mensaje").fill("Falta la propina del corte de ayer");
    await settle(page);
  };
  await report();
  await page.screenshot({ path: info.outputPath("reclamo.png") });
  await page.getByRole("button", { name: "Enviar", exact: false }).last().click();
  await expect(page.getByText(/Falta la propina/).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByTestId("reclamo-mensaje")).toHaveCount(0);
});

test("la dueña no tiene un pago propio que mirar", async ({ page }) => {
  await signIn(page, OWNER);
  await page.goto("/pago");
  await expect(page.getByRole("button", { name: "Hoy", exact: true }).or(page.getByTestId("inicio-cobrado")).or(page.getByText(/cada barbero ve su propio pago/)).first()).toBeVisible(FIRST);
  await expect(page.getByTestId("pago-total")).toHaveCount(0);
});

for (const { name, phone } of [{ name: "comisión", phone: COMMISSION_BARBER }, { name: "renta", phone: RENT_BARBER }]) {
  test(`cabe en 320 px a oscuras (${name})`, async ({ page }, info) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ colorScheme: "dark" });
    await openPay(page, phone);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: info.outputPath("320.png") });
  });
}
