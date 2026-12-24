import { expect, test } from "@playwright/test";

const PIECES = ["ai-button", "status-badge-animated", "screen-skeletons", "glass-icon", "empty-gallery-state", "barberlytics-logo", "input-group", "picker-field", "month-occupancy-grid", "shift-week-compact", "resource-day-grid", "empty-state"];
const FIRST = { timeout: 30_000 };

test("elegir el barbero abre la hora sola", async ({ page }, info) => {
  await page.goto("/piezas/picker-field");
  await page.getByText("Elige el barbero").click(FIRST);
  await page.getByText("Emilio Rojas").click();
  await page.getByText("10:30 a. m.").click();
  await expect(page.getByText("Emilio Rojas").last()).toBeVisible();
  await expect(page.getByText("10:30 a. m.").last()).toBeVisible();
  await page.getByText("Corte clásico").last().click();
  await page.getByText("Arreglo de barba").click();
  await expect(page.getByText("$ 50.000")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("servicios.png") });
});

test("la agenda: tocar abre, mantener da acciones y mantener y mover cambia la hora", async ({ page }, info) => {
  await page.goto("/piezas/resource-day-grid");
  const card = page.getByRole("button", { name: /^Andrés Ruiz/ });
  await card.click(FIRST);
  await expect(page.getByText("Abre la cita de Andrés Ruiz")).toBeVisible();

  const late = page.getByRole("button", { name: /^Mateo Vargas/ });
  const box = (await late.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + 20;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.up();
  await expect(page.getByText("Cancelar la cita")).toBeVisible();
  await page.waitForTimeout(400);
  await page.screenshot({ path: info.outputPath("menu.png") });
  await page.getByText("Mover", { exact: true }).click();
  await expect(page.getByText("Con Daniela Osorio")).toBeVisible();
  await page.getByText("Con Daniela Osorio").click();
  await expect(late).toHaveCount(0);

  // Ahora 10:00–11:00 está libre: la de las 11:00 sube una hora arrastrando.
  const from = (await card.boundingBox())!;
  await page.mouse.move(from.x + 80, from.y + 15);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.move(from.x + 80, from.y - 40, { steps: 6 });
  await page.mouse.move(from.x + 80, from.y + 15 - 112, { steps: 6 });
  await page.screenshot({ path: info.outputPath("arrastre.png") });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: /^Andrés Ruiz, 10:00/ })).toBeVisible();
});

test("la agenda pasa de barbero con la tira de caras", async ({ page }) => {
  await page.goto("/piezas/resource-day-grid");
  await page.getByRole("tab", { name: /^Andrés Gómez/ }).click(FIRST);
  await expect(page.getByRole("button", { name: /^Felipe Cano/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Carlos Pérez/ })).toHaveCount(0);
});

test.describe("en tableta", () => {
  test.use({ viewport: { width: 1024, height: 768 } });
  test("la agenda enseña varias personas a la vez", async ({ page }, info) => {
    await page.goto("/piezas/resource-day-grid");
    await expect(page.getByRole("button", { name: /^Mateo Vargas/ })).toBeVisible(FIRST);
    await expect(page.getByRole("button", { name: /^Felipe Cano/ })).toBeVisible();
    await page.screenshot({ path: info.outputPath("tableta.png") });
  });
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme });
    for (const id of PIECES) {
      test(`${id}: cabe a 375 y no falla`, async ({ page }, info) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error" && /React|prop/.test(message.text())) errors.push(message.text().slice(0, 200));
        });
        await page.goto(`/piezas/${id}`);
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(900);
        expect(errors).toEqual([]);
        await expect(page.getByText(/Todavía no hay demo/)).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
        await page.screenshot({ path: info.outputPath(`${id}.png`) });
      });
    }
  });
}
