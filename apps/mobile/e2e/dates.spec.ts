import { expect, test } from "@playwright/test";

test("deslizar la tarjeta pasa de día y «Hoy» devuelve", async ({ page }) => {
  await page.goto("/piezas/period-stepper");
  const card = page.getByText("Desliza esta tarjeta para cambiar de día.");
  await expect(card).toBeVisible({ timeout: 30_000 });
  const box = (await card.boundingBox())!;
  const swipe = async (distance: number) => {
    const x = 187;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + distance, y, { steps: 12 });
    await page.waitForTimeout(150);
    await page.mouse.move(x + distance + Math.sign(distance), y);
    await page.mouse.up();
  };
  const back = page.getByText("Hoy", { exact: true });
  await expect(back).toHaveCount(0);
  await swipe(-30);
  await expect(back).toHaveCount(0);
  await swipe(-150);
  await expect(back).toBeVisible();
  await swipe(150);
  await expect(back).toHaveCount(0);
});

test("el rango abre su hoja y un atajo la cierra", async ({ page }) => {
  await page.goto("/piezas/date-range-picker");
  await page.getByLabel("Periodo, Este mes").click({ timeout: 30_000 });
  await page.getByText("Trimestre").click();
  await expect(page.getByLabel("Periodo, Trimestre")).toBeVisible();
});

test("la hoja de horas abre en la elegida y guarda otra", async ({ page }) => {
  await page.goto("/piezas/time-picker");
  await page.getByLabel("Termina").click({ timeout: 30_000 });
  await page.getByText(/^7:30.p/).click();
  await expect(page.getByLabel("Termina")).toContainText("7:30");
  await page.getByLabel("Termina").click();
  await expect(page.getByRole("radio", { name: /^7:30.p/ })).toBeInViewport();
});

test("elegir un día en el calendario de Vaho quita el error", async ({ page }) => {
  await page.goto("/piezas/date-picker");
  await expect(page.getByText("Elige la fecha del bloqueo")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('input[type="date"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Fecha del bloqueo" }).click();
  await page.getByRole("button", { name: /, hoy$/ }).click();
  await expect(page.getByText("Elige la fecha del bloqueo")).toHaveCount(0);
});

for (const id of ["date-picker", "time-picker", "date-range-picker", "period-stepper", "period-navigator", "day-strip", "time-slot-groups", "time-slot-picker"]) {
  test(`${id}: cabe a 375 y no falla`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/piezas/${id}`);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(800);
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
    await page.screenshot({ path: info.outputPath(`${id}.png`) });
  });
}
