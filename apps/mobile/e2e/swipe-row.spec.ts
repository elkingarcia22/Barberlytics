import { expect, test, type Page } from "@playwright/test";

/** Arrastra la fila de una persona de un borde al otro, o una parte. */
async function drag(page: Page, name: string, from: number, to: number) {
  const box = await page.getByText(name).first().boundingBox();
  if (!box) throw new Error(`No se ve la fila de ${name}`);
  const y = box.y + box.height / 2;
  await page.mouse.move(from, y);
  await page.mouse.down();
  await page.mouse.move(to, y, { steps: 20 });
  // El valor animado llega un cuadro después del último movimiento.
  await page.waitForTimeout(80);
  await page.mouse.up();
}

const left = async (page: Page, name: string) => (await page.getByText(name).first().boundingBox())?.x ?? 0;

test.beforeEach(async ({ page }) => {
  await page.goto("/piezas/swipe-row");
  await expect(page.getByText("Mateo Vargas")).toBeVisible({ timeout: 30_000 });
});

test("deslizar del todo a la derecha confirma, no cobra", async ({ page }) => {
  await drag(page, "Mateo Vargas", 30, 370);
  await expect(page.getByText("Cita de Mateo Vargas confirmada")).toBeVisible();
  await expect(page.getByText("Cobrar a Mateo Vargas")).toHaveCount(0);
});

test("deslizar del todo a la izquierda cobra, no cancela", async ({ page }) => {
  await drag(page, "Mateo Vargas", 320, 5);
  await expect(page.getByText("Cobrar a Mateo Vargas")).toBeVisible();
  await expect(page.getByText("Mateo Vargas", { exact: true })).toBeVisible();
});

test("abrir una fila cierra la anterior", async ({ page }) => {
  const closed = await left(page, "Carlos Pérez");
  await drag(page, "Carlos Pérez", 300, 190);
  await expect.poll(() => left(page, "Carlos Pérez")).toBeLessThan(closed - 100);
  await drag(page, "Mateo Vargas", 300, 190);
  await expect.poll(() => left(page, "Carlos Pérez")).toBe(closed);
  await expect.poll(() => left(page, "Mateo Vargas")).toBeLessThan(closed - 100);
});

test("una fila deslizada no aparece abierta en otro registro al desplazarse", async ({ page }) => {
  await page.goto("/piezas/data-list-block");
  const labels = page.getByRole("button", { name: /hace \d+ días/ });
  await expect(labels.first()).toBeVisible({ timeout: 30_000 });
  const xs = async () => (await labels.all()).reduce<Promise<number[]>>(async (all, row) => [...(await all), Math.round((await row.boundingBox())?.x ?? 0)], Promise.resolve([]));
  const [closed] = await xs();
  const box = await labels.nth(1).boundingBox();
  if (!box) throw new Error("No se ve la segunda fila");
  const y = box.y + box.height / 2;
  await page.mouse.move(300, y);
  await page.mouse.down();
  await page.mouse.move(190, y, { steps: 20 });
  await page.waitForTimeout(80);
  await page.mouse.up();
  await expect.poll(async () => Math.min(...(await xs()))).toBeLessThan(closed - 50);
  for (let step = 0; step < 6; step += 1) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(150);
  }
  await expect.poll(async () => new Set(await xs())).toEqual(new Set([closed]));
});
