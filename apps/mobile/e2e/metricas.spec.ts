import { expect, test, type Page } from "@playwright/test";

import { ADMIN, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(600);
const button = (page: Page, name: RegExp | string) => page.getByRole("button", { name }).filter({ visible: true });

async function open(page: Page, phone: string, path: string) {
  await signIn(page, phone);
  await page.goto(path);
}

for (const { name, phone, manages } of [
  { name: "dueño", phone: OWNER, manages: true },
  { name: "administración", phone: ADMIN, manages: true },
  { name: "comisión", phone: COMMISSION_BARBER, manages: false },
  { name: "renta", phone: RENT_BARBER, manages: false },
]) {
  test(`Métricas, ${name}: la venta y sus temas`, async ({ page }, info) => {
    await open(page, phone, "/mas/metricas");
    await expect(button(page, /^Ventas/).first()).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("metricas.png") });
    await expect(button(page, /^Sugerencias/)).toHaveCount(manages ? 1 : 0);
    await expect(button(page, manages ? /^Barberos/ : /^Tu trabajo/)).toHaveCount(1);
  });
}

for (const path of ["/mas/metricas", "/mas/fidelizacion"]) {
  test(`${path}: recepción ve por qué no entra`, async ({ page }) => {
    await open(page, FRONT_DESK, path);
    await expect(page.getByText(path === "/mas/metricas" ? /Las métricas las ven/ : /Fidelización la ven/).first()).toBeVisible(FIRST);
  });
}

test("recepción no tiene Métricas ni Fidelización en Más", async ({ page }) => {
  await open(page, FRONT_DESK, "/mas");
  await expect(page.getByText("Enviar comentarios")).toBeVisible(FIRST);
  await expect(button(page, /^(Métricas|Fidelización)/)).toHaveCount(0);
});

test("tocar Ventas abre su detalle, y un tema mira el mismo periodo", async ({ page }, info) => {
  await open(page, OWNER, "/mas/metricas");
  await button(page, /^Ventas/).first().click(FIRST);
  await expect(page.getByText("Origen del ingreso")).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("ventas.png") });
  await page.goBack();
  await page.getByRole("tab", { name: "Semana" }).click();
  await settle(page);
  await button(page, /^Barberos/).first().click();
  await expect(page.getByTestId("metricas-barbers")).toBeVisible(FIRST);
  await button(page, "Periodo anterior").last().click();
  await settle(page);
  await expect(page.getByText("Neto por barbero")).toBeVisible();
});

test("una sugerencia de clientes en riesgo abre Clientes ya filtrado", async ({ page }) => {
  await open(page, OWNER, "/mas/metricas/sugerencias");
  await button(page, "Ver quiénes van tarde").first().click(FIRST);
  await expect(page).toHaveURL(/clientes\?condicion=late/);
});

test("una respuesta mala se atiende y deja de estar pendiente", async ({ page }, info) => {
  await open(page, OWNER, "/mas/fidelizacion");
  await page.getByRole("radio", { name: /^Por atender/ }).click(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("por-atender.png") });
  await button(page, /calificaci/).first().click();
  await button(page, "Atender").first().click(FIRST);
  await page.getByTestId("queja-nota").fill("Le ofrecí un arreglo gratis");
  await page.screenshot({ path: info.outputPath("queja.png") });
  await button(page, "Ya lo contacté").click();
  await expect(page.getByText("Le ofrecí un arreglo gratis").filter({ visible: true })).toBeVisible(FIRST);
  await expect(page.getByTestId("queja-nota")).toHaveCount(0);
});

test("las métricas de Fidelización: un tema abre lo que dijeron", async ({ page }, info) => {
  await open(page, OWNER, "/mas/fidelizacion");
  await page.getByRole("tab", { name: "Métricas" }).last().click(FIRST);
  await expect(page.getByTestId("fidelizacion-metricas")).toBeVisible(FIRST);
  await button(page, /^La espera/).first().click(FIRST);
  await expect(page.getByText(/a favor/).filter({ visible: true }).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("tema.png") });
  await page.goBack();
  await button(page, /^Campañas/).last().click(FIRST);
  await expect(page).toHaveURL(/mas\/campanas/);
});

test("Momentos: sus resultados dicen qué momento fue y abren su caso", async ({ page }) => {
  await open(page, OWNER, "/mas/fidelizacion");
  await page.getByRole("tab", { name: "Momentos" }).last().click(FIRST);
  await button(page, /^Resultados/).last().click(FIRST);
  await expect(button(page, /(Cumpleaños|Aniversario|Gracias)/).first()).toBeVisible(FIRST);
  await button(page, /(Cumpleaños|Aniversario|Gracias)/).first().click();
  await expect(page.getByTestId("caso-ahora")).toBeVisible(FIRST);
  await expect(page).toHaveURL(/ambito=momentos/);
});

for (const path of ["/mas/metricas", "/mas/metricas/sugerencias", "/mas/metricas/marketing", "/mas/fidelizacion", "/mas/fidelizacion/resultados"]) {
  test(`${path} cabe en 320 px a oscuras`, async ({ page }, info) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, OWNER, path);
    await page.waitForLoadState("networkidle");
    await settle(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: info.outputPath("320.png") });
  });
}

for (const path of ["/mas/metricas", "/mas/metricas/clientes", "/mas/fidelizacion", "/mas/fidelizacion/resultados"]) {
  test(`${path} sin conexión: lo guardado se sigue viendo, con su aviso`, async ({ page, context }, info) => {
    await open(page, OWNER, path);
    await page.waitForLoadState("networkidle");
    await settle(page);
    await context.setOffline(true);
    await page.evaluate(() => (navigator as unknown as { connection: EventTarget }).connection.dispatchEvent(new Event("change")));
    await expect(page.getByText(/Sin conexión/).filter({ visible: true }).first()).toBeVisible(FIRST);
    await page.screenshot({ path: info.outputPath("sin-conexion.png") });
  });
}
