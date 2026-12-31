import { expect, test, type Page } from "@playwright/test";

import { API_URL, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const field = (page: Page) => page.getByPlaceholder("Buscar clientes, pantallas…");
const customer = (page: Page) => page.getByRole("button", { name: /^Cliente, / }).filter({ visible: true });
const file = (page: Page) => page.getByTestId("siguiente-accion").filter({ visible: true });

interface Row {
  id: string;
  name: string;
  phone: string;
}

/** Los clientes que el servidor le da a esa persona: contra eso se compara. */
async function customersOf(page: Page, phone: string): Promise<Row[]> {
  await signIn(page, phone);
  const token = await page.evaluate(() => sessionStorage.getItem("vaho.sesion.token"));
  const response = await page.request.get(`${API_URL}/customers-v2`, { headers: { Authorization: `Bearer ${token}` } });
  return ((await response.json()) as { items: Row[] }).items;
}

test("sin sesión no se abre", async ({ page }) => {
  await page.goto("/buscar");
  await expect(page.getByLabel("Celular").first()).toBeVisible(FIRST);
  await expect(field(page)).toHaveCount(0);
});

test("dueña: encuentra por celular, abre la ficha de verdad y lo recuerda", async ({ page }, info) => {
  const [target] = await customersOf(page, OWNER);
  await page.goto("/buscar");
  await field(page).fill(target!.phone.slice(-10), FIRST);
  await expect(customer(page)).toHaveCount(1);
  await expect(customer(page)).toHaveAccessibleName(`Cliente, ${target!.name}`);
  await page.screenshot({ path: info.outputPath("resultado.png") });
  await customer(page).click();
  await expect(file(page)).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/clientes/${target!.id}$`));
  await page.screenshot({ path: info.outputPath("ficha.png") });

  await page.goto("/buscar");
  await expect(page.getByText("Recientes")).toBeVisible(FIRST);
  await expect(customer(page)).toHaveAccessibleName(`Cliente, ${target!.name}`);
  // Los de ejemplo ya no salen.
  await field(page).fill("carlos perez");
  await expect(page.getByText("+57 300 100 4000")).toHaveCount(0);
  await field(page).fill("a");
  await expect(page.getByText(/^5 de \d+$/).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("varios.png") });
});

test("dueña: encuentra y abre las pantallas de «Más»", async ({ page }) => {
  await signIn(page, OWNER);
  await page.goto("/buscar");
  await field(page).fill("seguimiento", FIRST);
  await page.getByRole("button", { name: "Pantalla, Más › Seguimiento" }).click();
  await expect(page).toHaveURL(/\/mas\/seguimiento$/);
});

for (const [name, phone] of [["por comisión", COMMISSION_BARBER], ["en renta", RENT_BARBER]] as const) {
  test(`barbero ${name}: solo los suyos, sin celular, y sin las pantallas que no abre`, async ({ page }, info) => {
    const everyone = await customersOf(page, OWNER);
    const mine = await customersOf(page, phone);
    const other = everyone.find((row) => !mine.some(({ id }) => id === row.id) && !mine.some((own) => own.name === row.name))!;
    await page.goto("/buscar");
    await field(page).fill(mine[0]!.name, FIRST);
    await expect(customer(page).first()).toBeVisible();
    await field(page).fill(other.name);
    await expect(customer(page).filter({ hasText: other.name })).toHaveCount(0);
    if (mine[0]!.phone) {
      await field(page).fill(mine[0]!.phone.slice(-10));
      await expect(page.getByText("Nada coincide")).toBeVisible();
    }
    await field(page).fill("campañas");
    await expect(page.getByText("Nada coincide")).toBeVisible();
    await page.screenshot({ path: info.outputPath("nada.png") });
    await field(page).fill(mine[0]!.name);
    await customer(page).first().click();
    await expect(page).toHaveURL(/\/cartera\/[^/]+$/);
    await expect(file(page)).toBeVisible();
  });
}

test("si los clientes no llegan, lo dice y al reintentar salen", async ({ page }, info) => {
  const [target] = await customersOf(page, OWNER);
  let isDown = true;
  await page.route("**/api/customers-v2", (route) => (isDown ? route.fulfill({ status: 500, json: { code: "internal", message: "x" } }) : route.continue()));
  await page.goto("/buscar");
  await field(page).fill(target!.name, FIRST);
  await expect(page.getByRole("button", { name: "Intentar de nuevo" })).toBeVisible(FIRST);
  await expect(page.getByText("Nada coincide")).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("error.png") });
  isDown = false;
  await page.getByRole("button", { name: "Intentar de nuevo" }).click();
  await expect(customer(page).first()).toBeVisible();
});

const lens = (page: Page) => page.getByRole("button", { name: "Buscar clientes y pantallas" }).filter({ visible: true });
const bell = (page: Page) => page.getByRole("button", { name: /^Notificaciones/ }).filter({ visible: true });
/** En la web de Expo las pestañas van arriba y tapan la cabecera; en el teléfono van abajo. */
const hideWebTabs = (page: Page) => page.addStyleTag({ content: '[role="tablist"][aria-label="Main"] { display: none !important; }' });

for (const { name, phone, tabs, own } of [
  { name: "dueña", phone: OWNER, tabs: ["/inicio", "/agenda", "/mas"], own: "/clientes" },
  { name: "recepción", phone: FRONT_DESK, tabs: ["/agenda", "/caja", "/mas"], own: "/clientes" },
  { name: "barbero", phone: COMMISSION_BARBER, tabs: ["/agenda", "/pago", "/mas"], own: "/cartera" },
]) {
  test(`${name}: la lupa, los avisos y la cuenta van arriba en sus pestañas`, async ({ page }, info) => {
    // Un teléfono pequeño: lo de la derecha no se monta sobre el título.
    await page.setViewportSize({ width: 320, height: 640 });
    await signIn(page, phone);
    for (const path of [...tabs, own]) {
      await page.goto(path);
      await expect(lens(page)).toHaveCount(1, FIRST);
      await expect(bell(page)).toHaveCount(1);
      // «Más» ya empieza por la cuenta: ahí el chip sobra.
      await expect(page.getByTestId("account-chip").filter({ visible: true })).toHaveCount(path === "/mas" ? 0 : 1);
      await hideWebTabs(page);
      const title = await page.getByRole("heading", { level: 1 }).filter({ visible: true }).first().boundingBox();
      expect(title!.x + title!.width).toBeLessThanOrEqual((await lens(page).boundingBox())!.x);
      await page.waitForTimeout(500);
      await page.screenshot({ path: info.outputPath(`${path.slice(1)}.png`) });
    }
  });
}

test("de la lupa a la ficha, y «Atrás» no vuelve a pasar por la búsqueda", async ({ page }) => {
  const [target] = await customersOf(page, OWNER);
  await page.goto("/mas");
  await expect(lens(page)).toBeVisible(FIRST);
  await hideWebTabs(page);
  await lens(page).click();
  await field(page).fill(target!.phone.slice(-10));
  await customer(page).click();
  await expect(file(page)).toBeVisible();
  await expect(field(page)).toHaveCount(0);
});
