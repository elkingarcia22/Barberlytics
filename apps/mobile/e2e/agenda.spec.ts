import { expect, test, type Page } from "@playwright/test";

import { ADMIN, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(500);
const slots = (page: Page) => page.getByRole("button", { name: /^Libre de .* agendar$/ });
const tile = (page: Page, name: RegExp) => page.getByRole("radio", { name });
const events = (page: Page) => page.getByRole("button", { name: /, \d+:\d+ .\. m\. a / });
/** Solo las citas: cuando se acaban las de la mañana, lo primero del día es el bloqueo del almuerzo. */
const appointments = (page: Page) => page.getByRole("button", { name: /^(?!Bloqueo,).*, \d+:\d+ .\. m\. a / });

interface RoleCase {
  name: string;
  phone: string;
  /** Ve a todo el equipo, no solo su columna. */
  team: boolean;
  /** Puede agendar encima de otra o fuera del horario. */
  force: boolean;
  contact: boolean;
}

/** El mismo reparto que en la web (`calendarAccess`). */
const ROLES: readonly RoleCase[] = [
  { name: "dueña", phone: OWNER, team: true, force: true, contact: true },
  { name: "administración", phone: ADMIN, team: true, force: true, contact: true },
  { name: "recepción", phone: FRONT_DESK, team: true, force: true, contact: true },
  { name: "barbero por comisión", phone: COMMISSION_BARBER, team: false, force: false, contact: false },
  { name: "barbero en renta", phone: RENT_BARBER, team: false, force: false, contact: false },
];

/** Abre la agenda en el próximo día con citas y huecos por delante: hoy depende de la hora y la demo cierra los domingos. */
async function openNextDay(page: Page, phone: string) {
  await signIn(page, phone);
  await page.goto("/agenda");
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
  for (let step = 0; step < 7; step += 1) {
    await page.getByRole("button", { name: "Día siguiente" }).click();
    await expect(slots(page).or(events(page)).or(page.getByText(/nadie trabaja|no trabajas/)).first()).toBeVisible(FIRST);
    await settle(page);
    if ((await appointments(page).count()) && (await slots(page).count())) return;
  }
  throw new Error("Ningún día de la semana tiene citas y huecos");
}

/** Elige en la pantalla de selección, que se abre encima de la hoja. */
async function pickFirst(page: Page, field: string, role: "radio" | "checkbox") {
  await page.getByTestId(field).click();
  const option = page.getByRole(role).last();
  await expect(option).toBeVisible();
  await settle(page);
}

for (const role of ROLES) {
  test(`${role.name}: ve su agenda y lo que puede hacer con una cita`, async ({ page }, info) => {
    await openNextDay(page, role.phone);
    await page.screenshot({ path: info.outputPath("agenda.png") });
    await expect(page.getByText(/^Cobrados/).filter({ visible: true })).toHaveCount(role.phone === FRONT_DESK ? 0 : 1);

    await appointments(page).first().click();
    await expect(page.getByTestId("cita-momento")).toBeVisible();
    await settle(page);
    await page.screenshot({ path: info.outputPath("cita.png") });
    await expect(page.getByRole("button", { name: "Ingresar" })).toBeVisible();

    await page.getByRole("button", { name: /Más/ }).last().click();
    await settle(page);
    await page.screenshot({ path: info.outputPath("acciones.png") });
    await expect(page.getByText("Escribir", { exact: true }).filter({ visible: true })).toHaveCount(role.contact ? 1 : 0);
    await expect(page.getByText("No vino", { exact: true })).toBeVisible();

    await page.goto("/cita/nueva");
    await expect(page.getByText("Falta elegir el cliente")).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("crear.png") });
    // El barbero agenda en su columna: no elige con quién.
    await expect(page.getByText("Elige el barbero").first()).toBeVisible({ visible: role.team });
  });
}

test("crear una cita desde un hueco, atenderla y cobrarla", async ({ page }, info) => {
  // Otra prueba a la vez puede haber tomado ese hueco: la app pregunta antes de agendar encima y se acepta.
  page.on("dialog", (dialog) => void dialog.accept());
  await openNextDay(page, OWNER);
  await slots(page).last().click();
  await expect(page.getByText("Falta elegir el cliente")).toBeVisible(FIRST);
  await page.getByTestId("cita-cliente").click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("clientes.png") });
  await page.getByPlaceholder(/Buscar por nombre/).last().fill("a");
  await settle(page);
  // La lista se pinta por partes: se espera a que la última fila sea la misma dos veces seguidas, y se toca esa.
  const lastRow = page.getByRole("radio").last();
  let person = "";
  await expect(async () => {
    const before = await lastRow.getAttribute("aria-label");
    await page.waitForTimeout(400);
    person = (await lastRow.getAttribute("aria-label")) ?? "";
    expect(person).toBe(before);
  }).toPass();
  const name = person.split(",")[0] ?? "";
  await page.getByRole("radio", { name: person, exact: true }).last().click();
  await pickFirst(page, "cita-servicios-campo", "checkbox");
  await page.screenshot({ path: info.outputPath("servicios.png") });
  await page.getByRole("checkbox", { name: /Diseño de cejas/ }).last().click();
  await page.getByRole("button", { name: /^(Listo|Elegir|Usar|Aplicar|Confirmar)/ }).last().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("lista-para-crear.png") });
  await page.getByRole("button", { name: /^Crear cita ·/ }).click();
  await expect(page.getByText("Cita creada")).toBeVisible();
  await page.getByText("Ver", { exact: true }).click();

  await expect(page.getByTestId("cita-momento")).toBeVisible();
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await page.getByRole("button", { name: "Ingresar" }).click();
  await expect(page.getByText("Ya llegó").first()).toBeVisible();
  await page.getByRole("button", { name: "Sentar" }).click();
  await expect(page.getByText(/^En la silla con/)).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("en-silla.png") });

  await page.getByRole("button", { name: /^Cobrar/ }).first().click();
  await expect(page.getByText("¿Cómo paga?").or(page.getByText(/paga/)).filter({ visible: true }).first()).toBeVisible();
  await page.getByRole("radio", { name: /^15 %/ }).click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("cobro-efectivo.png") });
  await page.getByRole("radio", { name: "Tarjeta" }).click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("cobro-tarjeta.png") });
  await page.getByRole("button", { name: /^Cobrar US\$/ }).last().click();
  await expect(page.getByText("Cita cobrada")).toBeVisible();
  await expect(page.getByText("Total cobrado")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("cobrada.png") });
});

test("cambiar la hora, cancelar y agendar otra vez", async ({ page }, info) => {
  page.on("dialog", (dialog) => void dialog.accept());
  await openNextDay(page, OWNER);
  await appointments(page).first().click();
  await page.getByRole("button", { name: "Editar" }).click();
  await expect(page.getByText("Cambiar la cita").filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Guardar cambios" })).toBeDisabled();
  await page.getByRole("radio", { name: /^\d+:\d+ .* con / }).last().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("editar.png") });
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Cita actualizada")).toBeVisible();

  await page.getByRole("button", { name: /Más/ }).last().click();
  await page.getByText("Cancelar cita", { exact: true }).last().click();
  await expect(page.getByText("El hueco quedó libre")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("cancelada.png") });
  await page.getByRole("button", { name: /próxima|Agendar/i }).first().click();
  await expect(page.getByRole("button", { name: /^(Crear cita ·|Falta elegir la hora)/ })).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("otra-vez.png") });
});

test("pasar una cita a otro día la sigue, y las flechas recorren el día nuevo", async ({ page }, info) => {
  // Si otra prueba dejó ocupado el vaporizador a esa hora, la app pregunta antes de agendar: se acepta.
  page.on("dialog", (dialog) => void dialog.accept());
  await openNextDay(page, OWNER);
  await appointments(page).first().click();
  const name = await page.getByRole("heading").last().innerText();
  await page.getByRole("button", { name: "Editar" }).click();
  await expect(page.getByText("Cambiar la cita").filter({ visible: true }).first()).toBeVisible();
  const days = page.getByRole("radiogroup", { name: "Elige el día" }).getByRole("radio");
  const times = page.getByRole("radio", { name: /^\d+:\d+ .* con / });
  await expect(times.first()).toBeVisible();
  // Se busca un día con horas libres, empezando por el final de la semana que se ve.
  for (const step of [5, 4, 3, 6]) {
    await days.nth(step).click();
    await settle(page);
    if (await times.count()) break;
  }
  await times.first().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("otro-dia.png") });
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Cita actualizada")).toBeVisible();
  await expect(page.getByText("Cambiar la cita", { exact: true })).toHaveCount(0);
  await expect(page.getByText(name).first()).toBeVisible();
  await expect(page.getByTestId("cita-momento")).toBeVisible();
  // En la web de la app las pestañas tapan la cabecera; en el teléfono van abajo.
  await page.getByRole("button", { name: "Cita siguiente" }).dispatchEvent("click");
  await settle(page);
  await expect(page.getByTestId("cita-momento")).toBeVisible();
  await expect(page.getByText("No encontramos esta cita")).toHaveCount(0);
});

test("el atajo «Bloquear» abre la hoja una sola vez", async ({ page }, info) => {
  page.on("dialog", (dialog) => void dialog.accept());
  await openNextDay(page, OWNER);
  await page.goto("/agenda?accion=bloquear");
  const field = page.getByText("Elige el barbero").last();
  await expect(field).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("bloquear.png") });
  await expect(page.getByRole("button", { name: "Crear bloqueo" }).last()).toBeDisabled();
  // El atajo se atiende una vez: cambiar de día no vuelve a abrir la hoja.
  await page.goBack();
  await page.getByRole("button", { name: "Día siguiente" }).click();
  await settle(page);
  await expect(page).not.toHaveURL(/cita\/bloquear/);
  await expect(page.getByText("Elige el barbero")).toHaveCount(0);
});

test("el barbero en renta bloquea en su columna; el de comisión no bloquea", async ({ page }) => {
  await signIn(page, RENT_BARBER);
  await page.goto("/agenda?accion=bloquear");
  await expect(page.getByText("Bloqueas en tu columna")).toBeVisible(FIRST);
  await signIn(page, COMMISSION_BARBER);
  await page.goto("/agenda?accion=bloquear");
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
  await settle(page);
  await expect(page).not.toHaveURL(/cita\/bloquear/);
});

test("un barbero en renta bloquea un rato libre y lo quita", async ({ page }, info) => {
  page.on("dialog", (dialog) => void dialog.accept());
  await openNextDay(page, RENT_BARBER);
  // El último hueco del día: «Libre de 5:30 p. m. a 6:00 p. m. con …».
  const free = (await slots(page).last().getAttribute("aria-label")) ?? "";
  const [, from, to] = /Libre de (.+) a (.+) con/.exec(free) ?? [];
  const before = await events(page).count();
  await page.getByRole("button", { name: "Más acciones" }).last().dispatchEvent("click");
  await page.getByText("Crear bloqueo", { exact: true }).last().click();
  await expect(page.getByText("Bloqueas en tu columna")).toBeVisible();
  // Exacta: «1:30 p. m.» también está dentro de «11:30 p. m.».
  await page.getByLabel("Hora de inicio").click();
  await page.getByRole("radio", { name: from, exact: true }).last().click();
  await page.getByLabel("Hora de fin").click();
  await page.getByRole("radio", { name: to, exact: true }).last().click();
  await page.getByTestId("bloqueo-descripcion").fill("Cita médica");
  await settle(page);
  await page.screenshot({ path: info.outputPath("bloqueo.png") });
  await page.getByRole("button", { name: "Crear bloqueo" }).last().click();
  await expect(page.getByText("Bloqueo creado")).toBeVisible();
  await expect(events(page)).toHaveCount(before + 1);
  await page.screenshot({ path: info.outputPath("bloqueado.png") });
  await page.getByRole("button", { name: /Cita médica$/ }).click();
  // Espera aprobación: abre su ficha, como en la web, y desde ahí se quita.
  await expect(page.getByText("Por aprobar", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Quitar el bloqueo" }).click();
  await expect(page.getByText("Bloqueo quitado").first()).toBeVisible();
  await expect(events(page)).toHaveCount(before);
});

test("un filtro atenúa las demás y un día cerrado lo dice", async ({ page }, info) => {
  await openNextDay(page, OWNER);
  await page.getByRole("button", { name: "Filtros" }).last().dispatchEvent("click");
  await tile(page, /^Por llegar/).click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("filtros.png") });
  await page.getByRole("button", { name: /^Ver \d+ citas?$/ }).click();
  // Lo puesto se ve sobre la agenda y se quita ahí mismo.
  const applied = page.getByRole("button", { name: /^Quitar Por llegar/ });
  await expect(applied).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("filtrada.png") });
  await applied.click();
  await expect(applied).toHaveCount(0);
  for (let step = 0; step < 7; step += 1) {
    if (await page.getByText("Este día nadie trabaja").count()) break;
    await page.getByRole("button", { name: "Día siguiente" }).click();
    await settle(page);
  }
  await expect(page.getByText("Este día nadie trabaja")).toBeVisible();
  await page.screenshot({ path: info.outputPath("cerrado.png") });
  await page.getByRole("button", { name: "Hoy", exact: true }).click();
  await expect(page.getByText(/^Hoy, /).filter({ visible: true })).toBeVisible();
});
