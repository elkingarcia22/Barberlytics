import { expect, test, type Page } from "@playwright/test";

import { askForCode, COMMISSION_BARBER, DEMO_CODE, OWNER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const CUSTOMERS = "**/api/customers-v2";
const total = (page: Page) => page.getByText(/^\d+ clientes$/).first();
const count = async (page: Page) => Number((await total(page).innerText()).split(" ")[0]);

test("sin sesión, un enlace a la barbería lleva a la entrada", async ({ page }, info) => {
  await page.goto("/clientes");
  await expect(page.getByRole("heading", { name: "Hola de nuevo" })).toBeVisible(FIRST);
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("entrada.png") });
});

test("un código equivocado dice cuántos intentos quedan y deja probar otra vez", async ({ page }, info) => {
  await askForCode(page, "3005550103");
  await page.keyboard.type("111111");
  await expect(page.getByText(/Te quedan \d intentos/)).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("equivocado.png") });
  await page.keyboard.type(DEMO_CODE);
  await expect(page.getByRole("heading", { name: "Agenda" })).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("dentro.png") });
});

test("la sesión sigue al recargar, y al cerrarla ya no se ve nada", async ({ page }, info) => {
  await signIn(page, OWNER);
  await page.goto("/cuenta");
  await expect(page.getByText("Massachusetts").first()).toBeVisible(FIRST);
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("cuenta.png") });
  page.on("dialog", (dialog) => void dialog.accept());
  await page.getByText("Cerrar sesión").click();
  await expect(page.getByRole("heading", { name: "Hola de nuevo" })).toBeVisible();
  await page.goto("/clientes");
  await expect(page.getByRole("heading", { name: "Hola de nuevo" })).toBeVisible(FIRST);
});

test("cada rol ve sus clientes", async ({ page, browser }, info) => {
  await signIn(page, OWNER);
  await page.goto("/clientes");
  await expect(total(page)).toBeVisible(FIRST);
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("clientes.png") });
  const all = await count(page);

  const other = await (await browser.newContext({ viewport: { width: 375, height: 812 }, baseURL: new URL(page.url()).origin })).newPage();
  await signIn(other, COMMISSION_BARBER);
  await other.goto("/cartera");
  await expect(total(other)).toBeVisible(FIRST);
  expect(await count(other)).toBeLessThan(all);
  await other.context().close();
});

test("si la lista falla se dice, y al reintentar llega", async ({ page }, info) => {
  await signIn(page, OWNER);
  await page.route(CUSTOMERS, (route) => route.fulfill({ status: 403, json: { code: "forbidden", message: "No puedes verlo." }, headers: { "Access-Control-Allow-Origin": "*" } }));
  await page.goto("/clientes");
  const retry = page.getByRole("button", { name: /Reintentar|Intentar de nuevo/ });
  await expect(retry).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("falla.png") });
  await page.unroute(CUSTOMERS);
  await retry.click();
  await expect(total(page)).toBeVisible();
});

test("si el servidor cierra la sesión, se vuelve a la entrada y se explica", async ({ page }) => {
  await signIn(page, OWNER);
  await page.route(CUSTOMERS, (route) => route.fulfill({ status: 401, json: { code: "unauthorized", message: "Tu sesión expiró." }, headers: { "Access-Control-Allow-Origin": "*" } }));
  await page.goto("/clientes");
  await expect(page.getByText("Tu sesión se cerró")).toBeVisible(FIRST);
});
