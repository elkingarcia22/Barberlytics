import { expect, test } from "@playwright/test";

const PIECES = ["metric-card", "metric-row", "sparkline-chart", "chart-shell", "chart-card", "dashboard-section", "detail-drawer", "segment-donut", "composition-donut", "chart-legend", "distribution-bar", "waffle-chart", "bar-list", "area-chart", "bar-chart", "heatmap-chart", "journey-loop"];

test("tocar una barra escribe su valor arriba y tocarla otra vez lo quita", async ({ page }) => {
  await page.goto("/piezas/chart-card");
  const canvas = page.getByTestId("chart-canvas");
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  const box = (await canvas.boundingBox())!;
  const wednesday = { x: (box.width * 2.5) / 7, y: 90 };
  await canvas.click({ position: wednesday });
  await expect(page.getByText("Mié · Con cita 18 · Sin cita 5")).toBeVisible();
  await page.waitForTimeout(400);
  await canvas.click({ position: wednesday });
  await expect(page.getByText("El sábado fue el día más lleno: 45 citas")).toBeVisible();
});

test("arrastrar de lado recorre los puntos", async ({ page }) => {
  await page.goto("/piezas/chart-card");
  const canvas = page.getByTestId("chart-canvas");
  await expect(canvas).toBeVisible({ timeout: 30_000 });
  const box = (await canvas.boundingBox())!;
  const y = box.y + 90;
  await page.mouse.move(box.x + 10, y);
  await page.mouse.down();
  await page.mouse.move(box.x + (box.width * 5.5) / 7, y, { steps: 14 });
  await expect(page.getByText("Sáb · Con cita 31 · Sin cita 14")).toBeVisible();
  await page.mouse.up();
  await expect(page.getByText("Sáb · Con cita 31 · Sin cita 14")).toBeVisible();
});

test("tocar el anillo destaca la porción y el centro la nombra", async ({ page }) => {
  await page.goto("/piezas/segment-donut");
  const donut = page.getByTestId("donut").first();
  await expect(donut).toBeVisible({ timeout: 30_000 });
  await donut.click({ position: { x: 148, y: 80 } });
  await expect(page.getByLabel("Completadas, 72")).toHaveAttribute("aria-selected", "true");
});

test("tocar una casilla del mapa dice cuántas citas hubo", async ({ page }) => {
  await page.goto("/piezas/heatmap-chart");
  const grid = page.getByTestId("heatmap");
  await expect(grid).toBeVisible({ timeout: 30_000 });
  await grid.click({ position: { x: 10, y: 10 } });
  await expect(page.getByText("Lun, 8–10 · Citas: 1")).toBeVisible();
});

test("el detalle abre en su hoja, entra a una persona y vuelve", async ({ page }, info) => {
  await page.goto("/piezas/detail-drawer");
  await page.getByText("Ver quiénes se alejan").click({ timeout: 30_000 });
  await expect(page.getByText("No vuelven desde hace más de lo que acostumbran")).toBeVisible();
  await page.waitForTimeout(600);
  await page.screenshot({ path: info.outputPath("detalle.png") });
  await page.getByText("Mateo Vargas").click();
  await expect(page.getByText("Lo que se sabe de Mateo Vargas.")).toBeVisible();
  await page.getByText("Volver", { exact: true }).click();
  await expect(page.getByText("No vuelven desde hace más de lo que acostumbran")).toBeVisible();
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme });
    for (const id of PIECES) {
      test(`${id}: cabe a 375 y no falla`, async ({ page }, info) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto(`/piezas/${id}`);
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(900);
        expect(errors).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
        await page.screenshot({ path: info.outputPath(`${id}.png`) });
      });
    }
  });
}
