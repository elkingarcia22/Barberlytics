import { expect, test } from "@playwright/test";

import { signIn } from "./session";

const FIRST = { timeout: 30_000 };

for (const width of [375, 320]) {
  test(`el avatar dice la sucursal y el rol, y desde ahí se cambian (${width} px)`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 812 });
    await signIn(page);
    await page.goto("/agenda");
    const chip = page.getByTestId("account-chip").filter({ visible: true });
    await expect(chip).toHaveAccessibleName(/^Tu cuenta, .+\. Sucursal: .+\. Rol: Dueño$/, FIRST);
    await page.waitForTimeout(1500);
    // Las pestañas del navegador tapan la cabecera: en el teléfono van abajo.
    await page.addStyleTag({ content: '[role="tablist"] { opacity: 0 }' });
    await page.screenshot({ path: info.outputPath("agenda.png") });

    await chip.dispatchEvent("click");
    // Cada uno en su fila, y cada fila abre solo su lista.
    await expect(page.getByRole("button", { name: /, Sucursal$/ })).toBeVisible();
    await page.waitForTimeout(500);
    await page.screenshot({ path: info.outputPath("cuenta.png") });
    await page.getByRole("button", { name: "Dueño, Rol" }).click();
    await expect(page.getByRole("radio", { name: /^Massachusetts/ })).toHaveCount(0);
    await page.screenshot({ path: info.outputPath("rol.png") });
    await page.getByRole("button", { name: "Volver" }).click();
    await page.getByRole("button", { name: "Dueño, Rol" }).click();
    await page.getByRole("radio", { name: /^Recepción/ }).click();
    await expect(page.getByTestId("account-chip").filter({ visible: true })).toHaveAccessibleName(/Rol: Recepción$/, FIRST);
  });
}
