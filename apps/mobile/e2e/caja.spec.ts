import { expect, test, type Page } from "@playwright/test";

import { ADMIN, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(500);
const NO_ACCESS = "No tienes acceso";

const KEEPERS = [
  { name: "dueña", phone: OWNER, blind: false },
  { name: "administración", phone: ADMIN, blind: false },
  { name: "recepción", phone: FRONT_DESK, blind: true },
] as const;

/** Solo recepción la tiene de pestaña; al dueño y a administración les queda dentro de «Más». */
const registerPath = (phone: string) => (phone === FRONT_DESK ? "/caja" : "/mas/caja");

async function openRegister(page: Page, phone: string) {
  await signIn(page, phone);
  await page.goto(registerPath(phone));
  await expect(page.getByTestId("caja-entradas")).toBeVisible(FIRST);
}

/** Un día anterior con cuentas cobradas: hoy depende de la hora y la demo cierra los domingos. */
async function openPastDay(page: Page, skip = 0) {
  for (let step = 0; step < skip; step += 1) await page.getByRole("button", { name: "Día anterior" }).click();
  for (let step = 0; step < 7; step += 1) {
    await page.getByRole("button", { name: "Día anterior" }).click();
    await expect(page.getByTestId("caja-entradas")).toBeVisible();
    await settle(page);
    if ((await page.getByRole("radio", { name: /^Cobradas/ }).count()) && (await page.getByRole("button", { name: "Contar y cerrar" }).count())) return;
  }
  throw new Error("Ningún día de la semana pasada tiene cuentas cobradas");
}

for (const role of KEEPERS) {
  test(`${role.name}: ve el día, una cuenta y cierra según lo que le toca`, async ({ page }, info) => {
    await openRegister(page, role.phone);
    await page.screenshot({ path: info.outputPath("hoy.png") });
    await openPastDay(page);
    await page.screenshot({ path: info.outputPath("caja.png") });
    await expect(page.getByText(/^Cobrados US/).filter({ visible: true })).toHaveCount(role.blind ? 0 : 1);

    await page.getByRole("radio", { name: /^Cobradas/ }).click();
    await page.getByRole("button", { name: /Efectivo|Tarjeta/ }).first().click();
    await expect(page.getByTestId("cuenta-lineas")).toBeVisible();
    await settle(page);
    await page.screenshot({ path: info.outputPath("cuenta.png") });

    await page.goto("/cobros/cierre?fecha=" + new Date(Date.now() - 86_400_000).toLocaleDateString("sv"));
    await expect(page.getByTestId("cierre-conteo")).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("cierre.png") });
    await expect(page.getByTestId("cierre-resultado")).toHaveCount(role.blind ? 0 : 1);
  });
}

for (const [name, phone] of [["comisión", COMMISSION_BARBER], ["renta", RENT_BARBER]] as const) {
  test(`barbero por ${name}: no entra a la caja ni con el enlace`, async ({ page }) => {
    await signIn(page, phone);
    // Su barra no tiene la pestaña: el enlace a la caja o a una cuenta lo deja en su agenda.
    for (const path of ["/caja", "/caja/x", "/mas/caja", "/mas/caja/x"]) {
      await page.goto(path);
      await expect(page.getByRole("button", { name: "Día siguiente" }).filter({ visible: true }).or(page.getByText(NO_ACCESS)).first(), path).toBeVisible(FIRST);
      await settle(page);
      await expect(page.getByTestId(/^(caja|cuenta)-/)).toHaveCount(0);
    }
    for (const path of ["/cobros/vender", "/cobros/movimiento", "/cobros/cierre", "/cobros/x/devolver"]) {
      await page.goto(path);
      await expect(page.getByText(NO_ACCESS).filter({ visible: true }).first(), path).toBeVisible(FIRST);
    }
  });
}

test("anotar una salida, cerrar el día con diferencia y verlo cerrado", async ({ page }, info) => {
  await openRegister(page, OWNER);
  // El backend es el mismo para todas las pruebas: se cierra un día que las demás no miran.
  await openPastDay(page, 8);
  await page.getByRole("button", { name: "Anotar entrada o salida" }).filter({ visible: true }).first().click();
  await page.getByLabel(/^¿?Cuánto/).filter({ visible: true }).first().fill("12");
  await page.getByTestId("movimiento-motivo").fill("Toallas nuevas");
  await settle(page);
  await page.screenshot({ path: info.outputPath("movimiento.png") });
  await page.getByRole("button", { name: "Anotar salida" }).click();
  await expect(page.getByText("Toallas nuevas")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("anotado.png") });

  await page.getByRole("button", { name: "Contar y cerrar" }).click();
  await expect(page.getByTestId("cierre-conteo")).toBeVisible();
  await page.getByText("Solo el total").click();
  await page.getByLabel("Efectivo contado, obligatorio").fill("1");
  await page.getByLabel("Efectivo contado, obligatorio").blur();
  await page.getByTestId("cierre-nota").fill("Se llevó a consignar");
  const acknowledge = page.getByRole("checkbox", { name: /revis/i });
  if (await acknowledge.count()) await acknowledge.click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("contado.png") });
  await page.getByRole("button", { name: /^Cerrar (la )?caja|^Cerrar el día/ }).filter({ visible: true }).last().click();
  await expect(page.getByTestId("caja-cierre")).toBeVisible();
  await expect(page.getByRole("button", { name: "Contar y cerrar" })).toHaveCount(0);
  await settle(page);
  await page.screenshot({ path: info.outputPath("cerrada.png"), fullPage: true });
});

test("vender un producto y verlo entre las cuentas de hoy", async ({ page }, info) => {
  await openRegister(page, FRONT_DESK);
  await page.goto("/cobros/vender");
  await page.getByTestId("venta-productos").click(FIRST);
  await settle(page);
  await page.getByRole("checkbox").first().click();
  await page.screenshot({ path: info.outputPath("productos.png") });
  await page.getByRole("button", { name: "Listo, 1 elegidas" }).click();
  await settle(page);
  await page.getByRole("radio", { name: "Transferencia" }).click();
  await page.screenshot({ path: info.outputPath("venta.png") });
  // Corregir la cantidad pasa por el campo vacío: no se cuela un «1» ni se puede cobrar a medias.
  const quantity = page.getByRole("slider").first();
  await quantity.fill("");
  await expect(page.getByRole("button", { name: "Falta la cantidad" })).toBeDisabled();
  await quantity.pressSequentially("3");
  await expect(quantity).toHaveValue("3");
  const pay = page.getByRole("button", { name: /^Cobrar/ }).filter({ visible: true }).last();
  const total = (await pay.innerText()).replace("Cobrar ", "");
  await pay.click();
  await expect(page.getByTestId("venta-productos")).toHaveCount(0);
  await page.goto("/caja");
  await expect(page.getByRole("button", { name: /Transferencia/ }).filter({ hasText: total }).first()).toBeVisible(FIRST);
});

test("si se corta la red al cobrar, reintentar no duplica la venta", async ({ page }, info) => {
  await openRegister(page, FRONT_DESK);
  await page.goto("/cobros/vender");
  await page.getByTestId("venta-productos").click(FIRST);
  await settle(page);
  await page.getByRole("checkbox").first().click();
  await page.getByRole("button", { name: "Listo, 1 elegidas" }).click();
  await settle(page);
  await page.getByRole("radio", { name: "Transferencia" }).click();
  // El servidor guarda la primera, pero su respuesta no llega.
  const saved: { id: string }[] = [];
  await page.route("**/api/sales", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const response = await route.fetch();
    saved.push(await response.json());
    if (saved.length === 1) return route.abort();
    return route.fulfill({ response });
  });
  const pay = page.getByRole("button", { name: /^Cobrar/ }).filter({ visible: true }).last();
  await pay.click();
  await expect(page.getByText("Sin conexión").filter({ visible: true }).first()).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("sin-respuesta.png") });
  await pay.click();
  await expect(page.getByTestId("venta-productos")).toHaveCount(0);
  expect(saved).toHaveLength(2);
  expect(saved[1].id).toBe(saved[0].id);
});

test("devolver una parte deja la cuenta como devuelta", async ({ page }, info) => {
  await openRegister(page, ADMIN);
  await openPastDay(page);
  await page.getByRole("radio", { name: /^Cobradas/ }).click();
  await page.getByRole("button", { name: /Efectivo|Tarjeta/ }).first().click();
  await expect(page.getByTestId("cuenta-lineas")).toBeVisible();
  await page.getByRole("button", { name: /Más/ }).last().click();
  await page.getByText("Devolver", { exact: false }).filter({ visible: true }).last().click();
  await page.getByTestId("devolucion-motivo").fill("No quedó conforme");
  await page.getByLabel(/^Cuánto/).filter({ visible: true }).first().fill("1");
  await page.getByLabel(/^Cuánto/).filter({ visible: true }).first().blur();
  await settle(page);
  await page.screenshot({ path: info.outputPath("devolver.png") });
  await page.getByRole("button", { name: /^Devolver/ }).filter({ visible: true }).last().click();
  await expect(page.getByTestId("devolucion-motivo")).toHaveCount(0);
  await expect(page.getByText("No quedó conforme")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("devuelta.png") });
});

test("una alerta de la revisión se marca y lleva a su cita", async ({ page }, info) => {
  // La demo no trae alertas: se le pone una a una cita de ese día.
  let item: { appointmentId: string; date: string } | undefined;
  page.on("response", async (response) => {
    if (!/\/transactions\?/.test(response.url()) || !response.ok()) return;
    const { items } = await response.json();
    item = items.find((account: { appointmentId: string | null; status: string }) => account.appointmentId && account.status === "paid");
  });
  await page.route(/\/register\/review/, (route) =>
    route.fulfill({ json: { items: [{ id: "f1", kind: "duplicateCharge", severity: "high", params: { client: "Mateo Ruiz", amount: 30, total: 30, count: 2 }, appointmentId: item?.appointmentId, date: item?.date.slice(0, 10) }] }, headers: { "access-control-allow-origin": "*" } }),
  );
  await openRegister(page, OWNER);
  await openPastDay(page);
  await page.getByRole("button", { name: "Contar y cerrar" }).click();
  await expect(page.getByTestId("cierre-revision")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("revision.png") });
  await page.getByTestId("cierre-revision").getByRole("button", { name: "Ver la cita" }).click();
  await expect(page.getByTestId("cita-momento")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("cita.png") });
});

for (const [size, width, dark] of [["320", 320, false], ["oscuro", 375, true]] as const) {
  test(`la caja cabe y se lee: ${size}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 720 });
    if (dark) await page.emulateMedia({ colorScheme: "dark" });
    await openRegister(page, OWNER);
    await openPastDay(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.screenshot({ path: info.outputPath("caja.png") });
    await page.getByRole("button", { name: "Contar y cerrar" }).click();
    await expect(page.getByTestId("cierre-conteo")).toBeVisible();
    await settle(page);
    await page.screenshot({ path: info.outputPath("cierre.png") });
  });
}
