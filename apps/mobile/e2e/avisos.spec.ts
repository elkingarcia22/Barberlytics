import { expect, test } from "@playwright/test";

import { signIn } from "./session";

const FIRST = { timeout: 30_000 };

test("la campana abre los avisos; tocar uno lo da por leído y abre su cita", async ({ page }, info) => {
  await signIn(page);
  await page.goto("/agenda");
  const bell = page.getByRole("button", { name: /^Notificaciones, \d+ sin leer$/ }).filter({ visible: true });
  await expect(bell).toHaveCount(1, FIRST);
  const unread = Number(/\d+/.exec((await bell.getAttribute("aria-label")) ?? "")?.[0]);
  await bell.dispatchEvent("click");
  await expect(page.getByRole("button", { name: "Marcar todo como leído" })).toBeVisible(FIRST);
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("avisos.png") });
  await page.getByRole("button", { name: /^Sin leer, Reserva en línea/ }).first().click();
  await expect(page).toHaveURL(/\/agenda\/.+fecha=/, FIRST);
  await page.goto("/agenda");
  await expect(page.getByRole("button", { name: `Notificaciones, ${unread - 1} sin leer` }).filter({ visible: true })).toHaveCount(1, FIRST);
});

test("lo demás de la cabecera va en «Más»: ayuda, procesos y «Enviar comentarios»", async ({ page }, info) => {
  await signIn(page);
  await page.goto("/mas");
  await expect(page.getByText("Enviar comentarios")).toBeVisible(FIRST);
  const at = async (name: string) => (await page.getByText(name, { exact: true }).boundingBox())!.y;
  const order = [await at("Ayuda"), await at("Centro de procesos"), await at("Enviar comentarios")];
  expect(order).toEqual([...order].sort((a, b) => a - b));
  await page.getByText("Centro de procesos").scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("mas.png") });
  await page.getByText("Centro de procesos").click();
  await expect(page.getByText("Nada en marcha")).toBeVisible();
});
