import { expect, test } from "@playwright/test";

test("arrastrar rápido hasta el final corre las demás, no las intercambia", async ({ page }) => {
  await page.goto("/piezas/sortable");
  await page.getByText("Editar orden").click({ timeout: 30_000 });
  const rows = page.getByLabel(/, posición \d+ de \d+$/);
  const names = () =>
    rows.evaluateAll((nodes) =>
      nodes
        .map((node) => ({ name: node.getAttribute("aria-label")!.split(",")[0]!, top: node.getBoundingClientRect().top }))
        .sort((a, b) => a.top - b.top)
        .map((row) => row.name),
    );
  const before = await names();
  const first = (await rows.first().boundingBox())!;
  const x = first.x + first.width - 28;
  const y = first.y + first.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 20, { steps: 5 });
  await page.waitForTimeout(80);
  // Un solo salto: como un dedo que va más rápido que los cuadros.
  await page.mouse.move(x, y + first.height * (before.length - 1));
  await page.mouse.move(x, y + first.height * (before.length - 1) + 1);
  await page.waitForTimeout(80);
  await page.mouse.up();
  await expect.poll(names).toEqual([...before.slice(1), before[0]]);
});
