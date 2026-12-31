import { expect, test } from "@playwright/test";

test("300 fotos se recorren enteras y solo se montan las que se ven", async ({ page }, info) => {
  await page.goto("/piezas/image-grid-list");
  const cells = page.getByLabel(/Foto \d+ de 300$/);
  await expect(cells.first()).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(500);
  expect(await cells.count()).toBeLessThan(100);
  await page.screenshot({ path: info.outputPath("fotos.png") });
  const box = (await cells.first().boundingBox())!;
  expect(Math.abs(box.width - box.height)).toBeLessThan(1);
  await page.mouse.move(180, 500);
  await expect(async () => {
    await page.mouse.wheel(0, 6000);
    await expect(page.getByLabel(/Foto 300 de 300$/)).toBeVisible({ timeout: 300 });
  }).toPass({ timeout: 20_000 });
  expect(await cells.count()).toBeLessThan(100);
  await page.getByLabel(/Foto 300 de 300$/).click({ delay: 700 });
  await expect(page.getByLabel(/Foto 300 de 300$/)).toHaveRole("checkbox");
});
