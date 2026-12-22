import { expect, test } from "@playwright/test";

const FIRST = { timeout: 30_000 };

test("la nota se guarda y cierra la hoja; si falla, sigue abierta con lo escrito", async ({ page }) => {
  await page.goto("/piezas/form-drawer?escena=datos.guardar");
  await page.getByLabel("Que falle").click(FIRST);
  await page.getByText("Agregar nota").click();
  const note = page.getByPlaceholder("Prefiere la máquina al 2");
  await note.fill("Al 2");
  await page.getByText("Guardar nota").click();
  await expect(page.getByText("No pudimos terminar")).toBeVisible();
  await expect(note).toHaveValue("Al 2");

  await page.goto("/piezas/form-drawer?escena=datos.guardar");
  await page.getByText("Agregar nota").click(FIRST);
  await note.fill("Al 2");
  await page.getByText("Guardar nota").click();
  await expect(page.getByText("Nota guardada")).toBeVisible();
  await expect(note).toHaveCount(0);
});

for (const failing of [false, true]) {
  test(`archivar un cupón al deslizar ${failing ? "lo devuelve si falla" : "ofrece deshacer"}`, async ({ page }) => {
    await page.goto("/piezas/data-list-block?escena=datos.archivar");
    const coupon = page.getByText("34 usos");
    await expect(coupon).toBeVisible(FIRST);
    if (failing) await page.getByLabel("Que falle").click();
    const box = (await coupon.boundingBox())!;
    await page.mouse.move(300, box.y);
    await page.mouse.down();
    await page.mouse.move(190, box.y, { steps: 10 });
    await page.mouse.up();
    await page.getByText("Archivar").first().click();
    await expect(coupon).toHaveCount(0);
    if (!failing) await page.getByText("Deshacer").click();
    await expect(coupon).toBeVisible();
  });
}
