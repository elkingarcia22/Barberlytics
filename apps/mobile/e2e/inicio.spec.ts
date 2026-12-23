import { expect, test, type Page } from "@playwright/test";

import { ADMIN, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(500);

for (const { name, phone } of [{ name: "dueña", phone: OWNER }, { name: "administración", phone: ADMIN }]) {
  test(`${name}: el día de un vistazo, con la misma cifra que Caja`, async ({ page }, info) => {
    await signIn(page, phone);
    await page.goto("/inicio");
    const card = page.getByTestId("inicio-cobrado");
    await expect(card).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("inicio.png"), fullPage: true });
    const collected = (await card.innerText()).match(/US\$\s?[\d.,]+/)?.[0] ?? "";
    expect(collected).not.toBe("");
    await card.click();
    await expect(page.getByTestId("caja-entradas")).toBeVisible(FIRST);
    await expect(page.getByText(collected).filter({ visible: true }).first()).toBeVisible();
    await expect(page).toHaveURL(/\/mas\/caja/);
    // Caja vive en «Más»: «Atrás» lleva allí, no a una pantalla sin salida.
    await page.locator("[aria-label*='back' i], [aria-label*='Atrás']").filter({ visible: true }).first().dispatchEvent("click");
    await expect(page.getByText("En la web", { exact: true })).toBeVisible();
  });
}

test("poner la meta del mes, cambiarla y quitarla", async ({ page }, info) => {
  await signIn(page, OWNER);
  await page.goto("/inicio");
  const card = page.getByTestId("inicio-meta");
  await expect(card).toBeVisible(FIRST);
  // La demo se comparte entre pruebas: puede traer ya una meta.
  await card.getByRole("button", { name: /Poner meta|Cambiar la meta/ }).dispatchEvent("click");
  const field = page.getByRole("dialog").or(page.locator("body")).getByLabel(/Meta de ingresos/).last();
  await field.fill("99000");
  await settle(page);
  await page.screenshot({ path: info.outputPath("meta.png") });
  await page.getByRole("button", { name: "Guardar meta" }).click();
  await expect(card.getByText(/de US\$\s?99.000/)).toBeVisible();
  await card.getByRole("button", { name: "Cambiar la meta" }).dispatchEvent("click");
  await page.getByRole("button", { name: "Quitar meta" }).click();
  await expect(card.getByText("Ponle una meta al mes")).toBeVisible();
});

for (const { name, phone } of [{ name: "recepción", phone: FRONT_DESK }, { name: "quien va por comisión", phone: COMMISSION_BARBER }, { name: "quien renta", phone: RENT_BARBER }]) {
  test(`${name} no ve el resumen del negocio`, async ({ page }) => {
    await signIn(page, phone);
    await page.goto("/inicio");
    await expect(page.getByRole("tab", { name: "Agenda" })).toHaveAttribute("aria-selected", "true", FIRST);
    await expect(page.getByTestId("inicio-cobrado")).toHaveCount(0);
  });
}

for (const scheme of ["light", "dark"] as const) {
  test(`cabe en 320 px, ${scheme === "light" ? "claro" : "oscuro"}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ colorScheme: scheme });
    await signIn(page, OWNER);
    await page.goto("/inicio");
    await expect(page.getByTestId("inicio-meta")).toBeVisible(FIRST);
    await settle(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: info.outputPath("320.png") });
    await page.getByTestId("inicio-citas").or(page.getByText("Hoy no hay citas")).first().scrollIntoViewIfNeeded();
    await settle(page);
    await page.screenshot({ path: info.outputPath("320-citas.png") });
    await page.getByTestId("inicio-meta").scrollIntoViewIfNeeded();
    await settle(page);
    await page.screenshot({ path: info.outputPath("320-meta.png") });
  });
}

test("Más: lo que vive en la web se abre en el navegador", async ({ page, context }, info) => {
  await signIn(page, OWNER);
  await page.goto("/mas");
  await expect(page.getByText("En la web", { exact: true })).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("mas.png") });
  await expect(page.getByRole("button", { name: /^Tu cuenta/ }).filter({ visible: true })).toHaveCount(1);
  // La Caja ya es de la app: se abre aquí y «Más» queda detrás.
  await page.getByRole("button", { name: /^Caja/ }).click();
  await expect(page.getByTestId("caja-entradas")).toBeVisible(FIRST);
  await page.goto("/mas");
  await context.route("**/gastos", (route) => route.fulfill({ contentType: "text/html", body: "Gastos" }));
  const opened = context.waitForEvent("page");
  await page.getByRole("button", { name: "Gastos" }).click();
  await (await opened).waitForURL("**/gastos");
});
