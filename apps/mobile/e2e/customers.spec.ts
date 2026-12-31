import { expect, test, type Page } from "@playwright/test";

import { ADMIN, API_URL, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const summary = (page: Page) => page.getByText(/^(\d+ de )?\d+ clientes?$/).first();
const settle = (page: Page) => page.waitForTimeout(500);

interface RoleCase {
  name: string;
  phone: string;
  path: string;
  contact: boolean;
  money: boolean;
  edit: boolean;
  remove: boolean;
}

/** Lo que cada rol puede hacer: el mismo reparto que en la web (`customerPermissions`). */
const ROLES: readonly RoleCase[] = [
  { name: "dueña", phone: OWNER, path: "/clientes", contact: true, money: true, edit: true, remove: true },
  { name: "administración", phone: ADMIN, path: "/clientes", contact: true, money: true, edit: true, remove: true },
  { name: "recepción", phone: FRONT_DESK, path: "/clientes", contact: true, money: false, edit: true, remove: false },
  { name: "barbero por comisión", phone: COMMISSION_BARBER, path: "/cartera", contact: false, money: true, edit: false, remove: false },
  { name: "barbero en renta", phone: RENT_BARBER, path: "/cartera", contact: false, money: true, edit: true, remove: true },
];

async function openList(page: Page, phone: string, path: string) {
  await signIn(page, phone);
  await page.goto(path);
  await expect(summary(page)).toBeVisible(FIRST);
}

/** La primera ficha de la lista. */
async function openFirst(page: Page) {
  await page.getByText(/^(Cita|Última) el .* · \d+ visitas?$/).first().click();
  await expect(page.getByTestId("siguiente-accion")).toBeVisible();
}

for (const role of ROLES) {
  test(`${role.name}: ve y hace lo que le toca`, async ({ page }, info) => {
    await openList(page, role.phone, role.path);
    await settle(page);
    await page.screenshot({ path: info.outputPath("lista.png") });

    await openFirst(page);
    await settle(page);
    await page.screenshot({ path: info.outputPath("resumen.png") });
    await expect(page.getByText("Valor de vida")).toHaveCount(role.money ? 1 : 0);
    await expect(page.getByRole("button", { name: "WhatsApp" })).toHaveCount(role.contact ? 1 : 0);

    await page.getByText("Visitas", { exact: true }).last().click();
    await settle(page);
    await page.screenshot({ path: info.outputPath("visitas.png") });
    if (!role.money) {
      // La pestaña Agenda sigue montada detrás, y ahí recepción sí ve lo que cobró: se mira solo esta ficha.
      await expect(page.getByText(/\$/).filter({ visible: true })).toHaveCount(0);
    }

    await page.getByText("Datos", { exact: true }).last().click();
    await expect(page.getByText("Datos del cliente")).toBeVisible();
    await expect(page.getByText("Correo", { exact: true })).toHaveCount(role.contact ? 1 : 0);
    await settle(page);
    await page.screenshot({ path: info.outputPath("datos.png") });

    const more = page.getByRole("button", { name: /Más/ }).last();
    if (role.contact || role.edit || role.remove) await more.click();
    await settle(page);
    await page.screenshot({ path: info.outputPath("acciones.png") });
    await expect(page.getByText("Borrar cliente")).toHaveCount(role.remove ? 1 : 0);
    await expect(page.getByText(/^(Bloquear|Desbloquear)$/)).toHaveCount(role.edit ? 1 : 0);
  });
}

test("filtrar por condición y por etapa, y quitarlo", async ({ page }, info) => {
  await openList(page, OWNER, "/clientes");
  const all = await summary(page).innerText();
  await page.getByRole("radio", { name: /^Al día/ }).click();
  await expect(summary(page)).toHaveText(/ de /);
  await page.getByRole("button", { name: /Filtros y orden/ }).click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("filtros.png") });
  await page.getByLabel("Etapa").last().click();
  await page.getByText("VIP", { exact: true }).last().click();
  await page.getByRole("button", { name: /^Ver \d+ clientes?/ }).click();
  await expect(page.getByRole("button", { name: /VIP/ }).first()).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("filtrada.png") });
  await page.getByRole("radio", { name: /^Todos/ }).click();
  await page.getByRole("button", { name: /VIP/ }).first().click();
  await expect(summary(page)).toHaveText(all);
});

test("crear, anotar, bloquear y borrar un cliente", async ({ page }, info) => {
  page.on("dialog", (dialog) => void dialog.accept());
  await openList(page, OWNER, "/clientes");
  await page.goto("/cliente/nuevo");
  const submit = page.getByRole("button", { name: "Crear cliente" }).last();
  await submit.click(FIRST);
  await expect(page.getByText("Escribe el nombre.")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("errores.png") });
  await page.getByTestId("cliente-firstName").fill("Tomás");
  await page.getByTestId("cliente-lastName").fill("Prueba Móvil");
  await page.getByLabel("Celular").first().fill("3109998877");
  await submit.click();
  await expect(page.getByTestId("siguiente-accion")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tomás Prueba Móvil" })).toBeVisible();
  await expect(page.getByText("Agéndale su primera cita")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("creado.png") });

  const more = page.getByRole("button", { name: /Más/ }).last();
  await more.click();
  await page.getByText("Agregar nota").last().click();
  await page.getByTestId("cliente-nota").fill("Prefiere la máquina al 2");
  await settle(page);
  await page.screenshot({ path: info.outputPath("nota.png") });
  await page.getByRole("button", { name: "Guardar nota" }).click();
  await page.getByText("Datos", { exact: true }).last().click();
  await expect(page.getByText("Prefiere la máquina al 2")).toBeVisible();

  await more.click();
  await page.getByText("Bloquear", { exact: true }).click();
  // Bloquear pide el motivo desde que se guarda en la ficha.
  await page.getByLabel(/^Motivo/).fill("Faltó tres veces sin avisar");
  await page.getByRole("button", { name: "Bloquear", exact: true }).last().click();
  await page.getByText("Resumen", { exact: true }).last().click();
  await expect(page.getByText("Nada: está bloqueado")).toBeVisible();

  await more.click();
  await page.getByText("Borrar cliente").click();
  await expect(page.getByText("Cliente borrado")).toBeVisible();
});

test("un celular repetido ofrece abrir la ficha de quien ya lo tiene", async ({ page }) => {
  await signIn(page, FRONT_DESK);
  const token = await page.evaluate(() => sessionStorage.getItem("vaho.sesion.token"));
  const { items } = await (await page.request.get(`${API_URL}/customers-v2`, { headers: { Authorization: `Bearer ${token}` } })).json();
  await page.goto("/cliente/nuevo");
  await page.getByTestId("cliente-firstName").fill("Otro", FIRST);
  await page.getByTestId("cliente-lastName").fill("Cliente");
  await page.getByLabel("Celular").first().fill(items[0].phone);
  await page.getByRole("button", { name: "Crear cliente" }).last().click();
  await page.getByRole("button", { name: `Abrir la ficha de ${items[0].name}` }).click();
  await expect(page.getByTestId("siguiente-accion")).toBeVisible();
  await expect(page.getByRole("heading", { name: items[0].name })).toBeVisible();
});

test("una ficha ajena no se abre para el barbero", async ({ page }) => {
  await signIn(page, OWNER);
  const token = await page.evaluate(() => sessionStorage.getItem("vaho.sesion.token"));
  const { items } = await (await page.request.get(`${API_URL}/customers-v2`, { headers: { Authorization: `Bearer ${token}` } })).json();
  await signIn(page, COMMISSION_BARBER);
  const mine = await page.evaluate(() => sessionStorage.getItem("vaho.sesion.token"));
  const own = await (await page.request.get(`${API_URL}/customers-v2`, { headers: { Authorization: `Bearer ${mine}` } })).json();
  const ownIds = new Set(own.items.map(({ id }: { id: string }) => id));
  const foreign = items.find(({ id }: { id: string }) => !ownIds.has(id));
  await page.goto(`/cartera/${foreign.id}`);
  await expect(page.getByText("Ese cliente no es tuyo").or(page.getByText(/no tienes|no puedes|permiso/i)).first()).toBeVisible(FIRST);
  await expect(page.getByText(foreign.name)).toHaveCount(0);
});

test("al crear un cliente con datos mal, el foco va al primer campo con error", async ({ page }, info) => {
  await signIn(page, OWNER);
  await page.goto("/cliente/nuevo");
  await page.getByTestId("cliente-firstName").fill("Mateo", FIRST);
  await page.getByRole("button", { name: "Crear cliente" }).click();
  await expect(page.getByTestId("cliente-lastName")).toBeFocused();
  await settle(page);
  await page.screenshot({ path: info.outputPath("primer-error.png") });
});

test("los chips quedan al centro de una tira que mide el blanco táctil", async ({ page }, info) => {
  await openList(page, OWNER, "/clientes");
  const gaps = (name: RegExp) =>
    page.getByRole("radio", { name }).first().evaluate((chip) => {
      let row = chip.parentElement!;
      while (getComputedStyle(row).overflowX !== "auto") row = row.parentElement!;
      const [outer, inner] = [row.getBoundingClientRect(), chip.getBoundingClientRect()];
      return { row: outer.height, above: inner.top - outer.top, below: outer.bottom - inner.bottom };
    });
  expect(await gaps(/^Al día/)).toEqual({ row: 44, above: 6, below: 6 });
  await settle(page);
  await page.screenshot({ path: info.outputPath("tira.png") });
});
