import { expect, test } from "@playwright/test";

import { signIn } from "./session";

test("tocar la fecha despliega el mes debajo, empuja la agenda y sigue abierto al elegir un día", async ({ page }, info) => {
  await signIn(page);
  await page.goto("/agenda");
  const date = page.getByRole("button", { name: /Elegir otro día$/ });
  const filters = page.getByRole("button", { name: /^Más acciones/ });
  await expect(date).toBeVisible({ timeout: 30_000 });
  await date.click();
  const next = page.getByRole("button", { name: "Mes siguiente" });
  await expect(next).toBeVisible();
  await page.screenshot({ path: info.outputPath("mes.png") });
  // Debajo de toda la fila, no metido entre la fecha y los botones.
  const [row, month] = [await filters.boundingBox(), await next.boundingBox()];
  expect(month!.y).toBeGreaterThanOrEqual(row!.y + row!.height);

  const before = await date.innerText();
  await next.click();
  await page.getByRole("button", { name: /, 15 de / }).click();
  await expect(date).not.toHaveText(before);
  await expect(next).toBeVisible();
  await date.click();
  await expect(next).toBeHidden();
});
