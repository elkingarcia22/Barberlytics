import { expect, test, type Page } from "@playwright/test";

import { ADMIN, FRONT_DESK, OWNER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(600);
const button = (page: Page, name: RegExp | string) => page.getByRole("button", { name }).filter({ visible: true });
const seen = (page: Page, text: RegExp | string) => page.getByText(text).filter({ visible: true }).first();
const SETTINGS = "/mas/fidelizacion/configurar";

async function open(page: Page, phone: string, path: string) {
  await signIn(page, phone);
  await page.goto(path);
}

test("Satisfacción se filtra desde su hoja", async ({ page }, info) => {
  await open(page, OWNER, "/mas/fidelizacion");
  await expect(button(page, /calificaci/).first()).toBeVisible(FIRST);
  await button(page, /^Filtros/).first().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("filtros.png") });
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`los filtros de la respuesta recortan la lista y no pasan a Métricas (${colorScheme})`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme });
    await open(page, OWNER, "/mas/fidelizacion");
    await expect(button(page, /calificaci/).first()).toBeVisible(FIRST);
    const total = async () => Number((await page.getByRole("radio", { name: /^Todos, / }).filter({ visible: true }).first().getAttribute("aria-label"))?.match(/\d+/)?.[0]);
    const all = await total();
    await button(page, /^Filtros/).first().click();
    await page.getByRole("combobox", { name: "Lo que menciona" }).last().click();
    await settle(page);
    await page.screenshot({ path: info.outputPath("temas.png") });
    await page.getByText("La espera", { exact: true }).last().click();
    await settle(page);
    const google = page.getByRole("switch", { name: /reseña en Google/ }).last();
    await google.scrollIntoViewIfNeeded();
    await settle(page);
    await page.screenshot({ path: info.outputPath("hoja-abajo.png") });
    await button(page, /^(Ver \d+|Listo)/).last().click();
    const chip = button(page, "Quitar La espera");
    await expect(chip).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("lista.png") });
    const some = await total();
    expect(some).toBeGreaterThan(0);
    expect(some).toBeLessThan(all);
    await page.getByRole("tab", { name: "Métricas" }).last().click();
    await expect(page.getByTestId("fidelizacion-metricas")).toBeVisible(FIRST);
    await expect(chip).toHaveCount(0);
    await page.getByRole("tab", { name: "Satisfacción" }).last().click();
    await chip.click(FIRST);
    await expect(chip).toHaveCount(0);
    expect(await total()).toBe(all);
  });
}

test("las canceladas de Métricas abren las citas de ese periodo", async ({ page }, info) => {
  await open(page, OWNER, "/mas/metricas/citas?estado=canceladas");
  await expect(seen(page, /Cancelad/)).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("citas.png") });
});

test("el caso de un momento enseña lo que el cliente tiene y lo que se le ha dado", async ({ page }, info) => {
  await open(page, OWNER, "/mas/fidelizacion/resultados");
  await button(page, /(Cumpleaños|Aniversario|Gracias)/).first().click(FIRST);
  await expect(page.getByTestId("caso-tiene")).toBeVisible(FIRST);
  await expect(page.getByTestId("caso-fidelidad")).toBeVisible(FIRST);
  await page.getByTestId("caso-tiene").scrollIntoViewIfNeeded();
  await settle(page);
  await page.screenshot({ path: info.outputPath("caso.png") });
});

test("administración llega a Configurar desde Fidelización y cambia las malas", async ({ page }, info) => {
  await open(page, ADMIN, "/mas/fidelizacion");
  await expect(button(page, /calificaci/).first()).toBeVisible(FIRST);
  await page.getByRole("button", { name: "Configurar" }).last().click(FIRST);
  await expect(page.getByTestId("encuesta-activa")).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("configurar.png") });
  await page.getByTestId("encuesta-low").click();
  await expect(button(page, "Guardar")).toBeDisabled(FIRST);
  await page.getByRole("tab", { name: "72 h" }).click();
  await page.screenshot({ path: info.outputPath("malas.png") });
  await button(page, "Guardar").click();
  await expect(seen(page, /Atenderla en 72 h/)).toBeVisible(FIRST);
});

test("el momento de cumpleaños guarda sus días", async ({ page }, info) => {
  await open(page, OWNER, SETTINGS);
  await button(page, /^Cumpleaños/).first().click(FIRST);
  await expect(page.getByTestId("momento-mensaje")).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("momento.png") });
  await button(page, "Sumar 1 día").first().click();
  await page.getByTestId("momento-automatico").scrollIntoViewIfNeeded();
  await page.getByTestId("momento-automatico").click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("momento-abajo.png") });
  await button(page, "Guardar").click();
  await expect(page.getByTestId("momento-mensaje")).toHaveCount(0, FIRST);
  await expect(page.getByTestId("fidelizacion-ajustes")).toBeVisible();
});

test("recepción no configura, ni con el enlace", async ({ page }) => {
  await open(page, FRONT_DESK, SETTINGS);
  await expect(seen(page, "La configuran el dueño y el administrador.")).toBeVisible(FIRST);
  await page.goto("/ajuste-fidelizacion/momento/birthday");
  await expect(seen(page, "La configuran el dueño y el administrador.")).toBeVisible(FIRST);
  await expect(button(page, "Guardar")).toHaveCount(0);
});

for (const [index, path] of [SETTINGS, "/ajuste-fidelizacion/encuesta/when", "/ajuste-fidelizacion/encuesta/questions", "/ajuste-fidelizacion/encuesta/google", "/ajuste-fidelizacion/momento/anniversary", "/ajuste-fidelizacion/momento/expiring", "/ajuste-fidelizacion/horario", "/mas/metricas/citas?estado=por-cobrar"].entries()) {
  test(`${path} cabe en 320 px a oscuras`, async ({ page }, info) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ colorScheme: "dark" });
    await open(page, OWNER, path);
    await page.waitForLoadState("networkidle");
    await settle(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: info.outputPath(`320-${index}.png`) });
  });
}

test("sin conexión, Configurar enseña lo guardado y no deja cambiarlo", async ({ page, context }, info) => {
  await open(page, OWNER, SETTINGS);
  await expect(page.getByTestId("encuesta-activa")).toBeVisible(FIRST);
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await page.evaluate(() => (navigator as unknown as { connection: EventTarget }).connection.dispatchEvent(new Event("change")));
  await expect(seen(page, /Sin conexión/)).toBeVisible(FIRST);
  await expect(page.getByTestId("encuesta-activa")).toBeDisabled();
  await page.screenshot({ path: info.outputPath("sin-conexion.png") });
});
