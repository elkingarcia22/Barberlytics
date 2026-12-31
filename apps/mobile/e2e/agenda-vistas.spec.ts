import { expect, test, type Page } from "@playwright/test";

import { ADMIN, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

// Las demás pantallas de la agenda: lista, semana, mes, búsqueda, ajustes, panel del día, lista de espera y ausencias.
const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(500);
const shown = (page: Page, text: string | RegExp) => page.getByText(text, { exact: true }).filter({ visible: true });
const CORS = { "Access-Control-Allow-Origin": "*" };

async function openAgenda(page: Page, phone: string) {
  await signIn(page, phone);
  await page.goto("/agenda");
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
}

/** Elige una fila de «Más acciones», junto a la fecha. Con varias pantallas apiladas, la de arriba es la última. */
async function choose(page: Page, label: string) {
  await page.getByRole("button", { name: /^Más acciones/ }).last().dispatchEvent("click");
  await settle(page);
  // Por su papel en la hoja: «Agenda» también es el nombre de la pestaña.
  await page.getByRole("checkbox", { name: label, exact: true }).or(page.getByRole("button", { name: label, exact: true })).last().click();
  await settle(page);
}

/** Elige la vista: está al comienzo de «Ajustes de la vista», y al tocarla se vuelve a la agenda. */
async function chooseView(page: Page, label: string) {
  await page.getByRole("button", { name: "Ajustes de la vista" }).last().dispatchEvent("click");
  // Dentro de su control: «Agenda» también es el nombre de la pestaña.
  const option = page.getByRole("tablist", { name: "Vista", exact: true }).last().getByRole("tab", { name: label, exact: true });
  await expect(option).toBeVisible(FIRST);
  await settle(page);
  await option.click();
  await expect(option).toBeHidden(FIRST);
  await settle(page);
}

async function expectFits(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
}

const ROLES = [
  { name: "dueña", phone: OWNER, team: true, money: true },
  { name: "administración", phone: ADMIN, team: true, money: true },
  { name: "recepción", phone: FRONT_DESK, team: true, money: false },
  { name: "barbero por comisión", phone: COMMISSION_BARBER, team: false, money: true },
  { name: "barbero en renta", phone: RENT_BARBER, team: false, money: true },
] as const;

for (const role of ROLES) {
  test(`${role.name}: las ocho pantallas abren con lo suyo`, async ({ page }, info) => {
    test.setTimeout(120_000);
    const shot = (name: string) => page.screenshot({ path: info.outputPath(`${name}.png`) });
    await openAgenda(page, role.phone);

    await chooseView(page, "Agenda");
    await page.getByRole("button", { name: "Día siguiente" }).last().click();
    await settle(page);
    await shot("lista");

    await chooseView(page, "Semana");
    // Quien ve al equipo tiene los siete días en cifras; un barbero, su semana por horas.
    if (role.team) {
      await expect(page.getByRole("button", { name: /% ocupado/ }).first()).toBeVisible(FIRST);
      const money = await page.getByRole("button", { name: /% ocupado.*\$/ }).count();
      if (role.money) expect(money).toBeGreaterThan(0);
      else expect(money).toBe(0);
    } else {
      await expect(page.getByRole("button", { name: /, ver el día$/ })).toHaveCount(7, FIRST);
    }
    await shot("semana");

    await chooseView(page, "Mes");
    await expect(page.getByRole("button", { name: "Mes siguiente" })).toBeVisible(FIRST);
    await expect(page.getByText(/citas · .* % ocupado/).first()).toBeVisible(FIRST);
    await shot("mes");

    await page.goto("/agenda/dia");
    await expect(shown(page, "Por atender").first()).toBeVisible(FIRST);
    await settle(page);
    await shot("panel");
    await expect(shown(page, "Del día")).toHaveCount(role.money ? 1 : 0);

    await page.goto("/agenda/buscar");
    await expect(shown(page, "Busca una cita")).toBeVisible(FIRST);
    await page.getByRole("searchbox").or(page.getByPlaceholder(/Nombre,/)).last().fill("corte");
    // Los resultados, no el esqueleto: cada fila dice qué se hace, y aquí todas llevan un corte.
    const found = page.getByRole("button", { name: /, .*\d.* · .*corte/i }).last();
    await expect(found).toBeVisible(FIRST);
    await shot("buscar");
    await found.click();
    await expect(page).toHaveURL(/\/agenda\/[^/?]+\?fecha=/);

    // En «Mes» también salen todas las opciones, y elegir la vista lleva a la agenda aunque se entre por un enlace.
    await page.goto("/agenda/ajustes");
    await expect(page.getByRole("tab", { name: "Mes", exact: true })).toHaveAttribute("aria-selected", "true", FIRST);
    await expect(page.getByTestId("agenda-ajuste-price")).toBeVisible();
    await page.getByRole("tab", { name: "Día", exact: true }).click();
    await expect(page.getByRole("button", { name: "Día siguiente" }).last()).toBeVisible(FIRST);
    await page.goto("/agenda/ajustes");
    await expect(page.getByTestId("agenda-ajuste-price")).toBeVisible(FIRST);
    await shot("ajustes");

    await page.goto("/agenda/espera");
    await expect(page.getByRole("button", { name: "Añadir cliente" })).toBeVisible(FIRST);
    await settle(page);
    await shot("espera");

    await page.goto("/agenda/ausencias");
    await expect(page.getByRole("button", { name: "Pedir una ausencia" })).toBeVisible(FIRST);
    await settle(page);
    await shot("ausencias");

    await page.goto("/cita/ausencia");
    await expect(page.getByTestId("ausencia-nota")).toBeVisible(FIRST);
    await settle(page);
    await shot("pedir");
  });
}

test("los filtros cuentan también en Semana y Mes, y las dos llenan la pantalla", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  await chooseView(page, "Semana");
  const day = page.getByRole("button", { name: /% ocupado/ });
  await expect(day.first()).toBeVisible(FIRST);
  // De borde a borde: la fila empieza en la orilla y termina en la otra.
  const row = await day.first().boundingBox();
  expect(row!.x).toBeLessThanOrEqual(1);
  expect(row!.width).toBeGreaterThanOrEqual(page.viewportSize()!.width - 2);
  await page.screenshot({ path: info.outputPath("semana.png") });

  await page.getByRole("button", { name: "Filtros" }).last().dispatchEvent("click");
  await page.getByRole("radio", { name: /^Por llegar/ }).last().click();
  await page.getByRole("button", { name: /^Ver \d+/ }).last().click();
  await expect(page.getByRole("button", { name: /\d+ de \d+ citas/ }).first()).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("semana-filtro.png") });

  await chooseView(page, "Mes");
  await expect(shown(page, /^\d+ de \d+ citas · El que más/).first()).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("mes-filtro.png") });
  await expectFits(page);
});

test("de la semana al día, y la vista elegida se recuerda", async ({ page }) => {
  await openAgenda(page, OWNER);
  await chooseView(page, "Semana");
  await page.getByRole("button", { name: "Semana siguiente" }).click();
  await page.getByRole("button", { name: /% ocupado/ }).first().click();
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
  await chooseView(page, "Mes");
  await page.reload();
  await expect(page.getByRole("button", { name: "Mes siguiente" })).toBeVisible(FIRST);
});

test("el equipo lado a lado, una persona sola y su semana por horas", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  const headers = page.getByRole("button", { name: /^Ver solo a / });
  await expect(page.getByRole("tab", { name: "Trabajando" })).toHaveAttribute("aria-selected", "true", FIRST);
  await expect(headers.first()).toBeVisible(FIRST);
  const working = await headers.count();
  expect(working).toBeGreaterThan(1);
  await settle(page);
  await page.screenshot({ path: info.outputPath("trabajando.png") });
  await page.getByRole("tab", { name: "Todo el equipo" }).click();
  await expect.poll(() => headers.count()).toBeGreaterThan(working);
  await settle(page);
  await page.screenshot({ path: info.outputPath("equipo.png") });
  await expectFits(page);

  await headers.nth(1).click();
  await expect(headers).toHaveCount(0);
  await settle(page);
  await page.screenshot({ path: info.outputPath("una-persona.png") });

  await chooseView(page, "Semana");
  const days = page.getByRole("button", { name: /, ver el día$/ });
  await expect(days).toHaveCount(7, FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("su-semana.png") });
  await expectFits(page);
  await days.last().click();
  await expect(days).toHaveCount(0);

  await page.getByRole("tab", { name: "Trabajando" }).click();
  await chooseView(page, "Agenda");
  await page.getByRole("button", { name: "Ver los días siguientes" }).last().click(FIRST);
  await expect(page.getByRole("heading", { name: /^(Lunes|Martes|Miércoles|Jueves|Viernes|Sábado|Domingo), / }).first()).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("agenda.png") });
});

test("el resumen del día lleva a la agenda de un barbero", async ({ page }) => {
  await openAgenda(page, OWNER);
  await choose(page, "Resumen del día");
  await page.getByRole("button", { name: /Abrir su día/ }).first().click(FIRST);
  await expect(page).toHaveURL(/\/agenda(\?.*)?$/);
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
});

test("los ajustes de la tarjeta se guardan y se restablecen", async ({ page }) => {
  await openAgenda(page, OWNER);
  await page.goto("/agenda/ajustes");
  const price = page.getByTestId("agenda-ajuste-price");
  await expect(price).toHaveAttribute("aria-checked", "false", FIRST);
  await price.click();
  await expect(price).toHaveAttribute("aria-checked", "true");
  await page.reload();
  await expect(price).toHaveAttribute("aria-checked", "true", FIRST);
  await page.getByRole("button", { name: "Restablecer la tarjeta" }).click();
  await expect(price).toHaveAttribute("aria-checked", "false");
});

test("la lista de espera: apuntar a alguien y abrir su cita", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  await page.goto("/agenda/espera");
  await page.getByRole("button", { name: "Añadir cliente" }).click(FIRST);
  await page.getByTestId("espera-cliente").click(FIRST);
  await settle(page);
  const person = page.getByRole("radio").nth(5);
  const name = (await person.getAttribute("aria-label"))?.split(",")[0] ?? "";
  await person.click();
  await settle(page);
  await page.getByTestId("espera-servicio").click();
  await settle(page);
  await page.getByRole("radio").first().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("apuntar.png") });
  await page.getByRole("button", { name: "Apuntar a la lista" }).click();
  await expect(page.getByText("Añadido a la lista de espera").first()).toBeVisible();
  await page.getByRole("button", { name: new RegExp(`^${name}`) }).last().click();
  await expect(page.getByTestId("cita-cliente")).toContainText(name, FIRST);
});

test("un barbero pide un día y la dueña lo rechaza con su motivo", async ({ page, browser }, info) => {
  test.setTimeout(90_000);
  const note = `Cita médica ${Date.now()}`;
  await openAgenda(page, COMMISSION_BARBER);
  // Lejos y con día propio: el servidor de demo es el mismo para todas las pruebas, y dos ausencias no se pueden pisar.
  await page.goto("/cita/ausencia?fecha=2027-06-16");
  await page.getByText("Permiso", { exact: true }).last().click(FIRST);
  await page.getByTestId("ausencia-nota").fill(note);
  await page.getByRole("button", { name: "Guardar ausencia" }).click();
  await expect(page.getByText("Ausencia pedida: queda por aprobar").first()).toBeVisible();

  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, locale: "es-CO", baseURL: info.project.use.baseURL });
  const owner = await context.newPage();
  await openAgenda(owner, OWNER);
  await owner.goto("/agenda/ausencias");
  await owner.getByRole("button", { name: /Permiso.*16 jun 2027/ }).first().click(FIRST);
  await expect(owner.getByText(`«${note}»`)).toBeVisible(FIRST);
  await settle(owner);
  await owner.screenshot({ path: info.outputPath("revisar.png") });
  await owner.getByTestId("ausencia-rechazar").click();
  await owner.getByTestId("ausencia-motivo").fill("Ese día falta gente", FIRST);
  await owner.getByRole("button", { name: "Rechazar" }).last().click();
  await expect(owner.getByText("Rechazada").first()).toBeVisible();
  await context.close();
});

test("si el servidor falla se dice y se puede reintentar", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  const fail = (route: import("@playwright/test").Route) => route.fulfill({ status: 500, json: { code: "server", message: "Algo falló." }, headers: CORS });
  await page.route(/\/calendar\/month/, fail);
  await page.route(/\/team\/absences/, fail);
  await chooseView(page, "Mes");
  await expect(page.getByRole("button", { name: "Intentar de nuevo" })).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("error-mes.png") });
  await page.unroute(/\/calendar\/month/);
  await page.getByRole("button", { name: "Intentar de nuevo" }).click();
  await expect(page.getByText(/citas · .* % ocupado/).first()).toBeVisible(FIRST);
  await page.goto("/agenda/ausencias");
  await expect(page.getByRole("button", { name: /Reintentar|Intentar de nuevo/ }).last()).toBeVisible(FIRST);
});

test("sin conexión se ve lo guardado y no se puede crear", async ({ page, context }, info) => {
  await openAgenda(page, OWNER);
  await chooseView(page, "Semana");
  await expect(page.getByRole("button", { name: /% ocupado/ }).first()).toBeVisible(FIRST);
  await context.setOffline(true);
  // Chromium sin pantalla corta la red pero no siempre avisa a la página, y la app escucha ese aviso.
  await page.evaluate(() => (navigator as unknown as { connection?: EventTarget }).connection?.dispatchEvent(new Event("change")));
  await expect(page.getByText(/Sin conexión/).filter({ visible: true }).first()).toBeVisible(FIRST);
  await expect(page.getByRole("button", { name: /% ocupado/ }).first()).toBeVisible();
  await page.screenshot({ path: info.outputPath("sin-conexion.png") });
  await page.getByRole("button", { name: "Crear cita" }).last().click();
  await expect(page).toHaveURL(/\/agenda$/);
});

const SCREENS = ["/agenda/asistente", "/cita/bloquear", "/agenda/dia", "/agenda/ajustes", "/agenda/espera", "/agenda/ausencias"] as const;
for (const [size, width, dark] of [["320", 320, false], ["430", 430, false], ["oscuro", 375, true]] as const) {
  test(`cabe y se lee: ${size}`, async ({ page }, info) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 812 });
    await page.emulateMedia({ colorScheme: dark ? "dark" : "light" });
    await openAgenda(page, OWNER);
    for (const view of ["Agenda", "Semana", "Mes"]) {
      await chooseView(page, view);
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: info.outputPath(`${view}.png`) });
      await expectFits(page);
    }
    for (const path of SCREENS) {
      await page.goto(path);
      await expect(page.getByRole("button").first()).toBeVisible(FIRST);
      await page.waitForLoadState("networkidle");
      await settle(page);
      await page.screenshot({ path: info.outputPath(`${path.split("/").pop()}.png`) });
      await expectFits(page);
    }
  });
}
