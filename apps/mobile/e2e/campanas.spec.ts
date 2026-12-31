import { expect, test, type Page } from "@playwright/test";

import { ADMIN, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const LIST = "/mas/campanas";
const settle = (page: Page) => page.waitForTimeout(500);
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).filter({ visible: true });

for (const [name, phone] of [["dueña", OWNER], ["administración", ADMIN]] as const) {
  test(`${name}: la lista, una campaña y su gente`, async ({ page }, info) => {
    await signIn(page, phone);
    await page.goto(LIST);
    await expect(page.getByText(/Les llegó a \d+/).first()).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("lista.png") });
    await page.getByText(/Les llegó a \d+/).first().click();
    await expect(page.getByText("Qué pasó con cada uno")).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("datos.png") });
    await page.getByText("Personas", { exact: false }).filter({ visible: true }).first().click();
    await settle(page);
    await page.screenshot({ path: info.outputPath("personas.png") });
  });
}

for (const [name, phone] of [["recepción", FRONT_DESK], ["barbero por comisión", COMMISSION_BARBER], ["barbero en renta", RENT_BARBER]] as const) {
  test(`${name}: no ve las campañas, ni con el enlace`, async ({ page }) => {
    await signIn(page, phone);
    await page.goto("/mas");
    await expect(button(page, /^Seguimiento/)).toBeVisible(FIRST);
    await expect(button(page, /^Campañas/)).toHaveCount(0);
    for (const path of [LIST, `${LIST}/cmp-1`, "/campana/nueva"]) {
      await page.goto(path);
      await expect(page.getByText(/No tienes acceso|dueño/i).filter({ visible: true }).first()).toBeVisible(FIRST);
    }
  });
}

test("una campaña nueva: quiénes, mensaje, envío y confirmación, una sola vez", async ({ page }, info) => {
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.accept();
  });
  const posts: (string | undefined)[] = [];
  page.on("request", (request) => request.method() === "POST" && request.url().endsWith("/campaigns") && posts.push(request.headers()["idempotency-key"]));
  await signIn(page, OWNER);
  await page.goto("/campana/nueva");
  await expect(button(page, "Elige al menos un cliente")).toBeDisabled(FIRST);
  await page.getByRole("checkbox").first().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("quienes.png") });
  await button(page, /^Siguiente \(\d+\)$/).click();
  await page.getByTestId("campana-nombre").fill("Prueba de enero");
  await settle(page);
  await page.screenshot({ path: info.outputPath("mensaje.png") });
  await button(page, "Siguiente: el envío").click();
  await expect(page.getByTestId("campana-vista-previa")).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("envio.png") });
  await button(page, /^Mandar a \d+$/).click();
  await expect.poll(() => posts.length).toBe(1);
  expect(asked).toHaveLength(1);
  expect(posts[0]).toBeTruthy();
  await page.goto(LIST);
  await expect(page.getByText("Prueba de enero").first()).toBeVisible(FIRST);
});

test("repetir llega con quienes no reservaron, y cancelar lo pendiente pregunta", async ({ page }) => {
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.accept();
  });
  await signIn(page, ADMIN);
  await page.goto(LIST);
  await page.getByText("Te extrañamos").first().click();
  const repeat = button(page, /^Repetir con los \d+/);
  await expect(repeat).toBeVisible(FIRST);
  const count = (await repeat.innerText()).match(/\d+/)?.[0];
  await repeat.click();
  await expect(button(page, `Siguiente (${count})`)).toBeVisible(FIRST);

  await page.goto(LIST);
  await page.getByText("Diciembre: agenda abierta").first().click();
  await button(page, "Cancelar lo pendiente").click();
  await expect.poll(() => asked.length).toBe(1);
  await expect(page.getByText("Cancelada", { exact: true }).filter({ visible: true }).first()).toBeVisible(FIRST);
});

for (const [size, width, dark] of [["320", 320, false], ["oscuro", 375, true]] as const) {
  test(`${size}: la lista y una campaña caben a lo ancho`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 700 });
    if (dark) await page.emulateMedia({ colorScheme: "dark" });
    await signIn(page, OWNER);
    await page.goto(LIST);
    await page.getByText("VIP: fin de año").first().click(FIRST);
    await expect(page.getByText("Qué pasó con cada uno")).toBeVisible(FIRST);
    for (const [index, title] of ["Qué pasó con cada uno", "Reservas día por día", "¿Las trajo la campaña?", "El mensaje"].entries()) {
      await page.getByText(title, { exact: true }).last().scrollIntoViewIfNeeded();
      await settle(page);
      await page.screenshot({ path: info.outputPath(`campana-${index}.png`) });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
