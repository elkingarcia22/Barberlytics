import { expect, test, type Page } from "@playwright/test";

import { COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

// Lo que la agenda tenía solo en la web: equipo compartido, filtros, bloqueos que se repiten, citas enlazadas y el asistente.
const FIRST = { timeout: 30_000 };
const CORS = { "Access-Control-Allow-Origin": "*" };
const settle = (page: Page) => page.waitForTimeout(500);

async function openAgenda(page: Page, phone: string) {
  await signIn(page, phone);
  await page.goto("/agenda");
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
}

/** Elige una fila de «Más acciones», junto a la fecha. Con varias pantallas apiladas, la de arriba es la última. */
async function choose(page: Page, label: string) {
  await page.getByRole("button", { name: /^Más acciones/ }).last().dispatchEvent("click");
  // Con el servidor recién encendido el menú tarda: se espera a que esté y a que termine de abrirse.
  await expect(page.getByText(label, { exact: true }).last()).toBeVisible(FIRST);
  await settle(page);
  await page.getByText(label, { exact: true }).last().click();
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

const events = (page: Page) => page.getByRole("button", { name: /^(?!Quitar).*\d.* · / });
const dayOf = (page: Page) =>
  page.evaluate(() => {
    const date = new Date();
    do date.setDate(date.getDate() + 1);
    while (date.getDay() === 0);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  });

interface DayData {
  appointments: { id: string; barberId: string; serviceIds: string[]; status: string; start: string; linkId?: string | null }[];
}
/** Abre un día en una vista y devuelve lo que contestó el servidor. */
async function openDay(page: Page, date: string, view: "day" | "list"): Promise<DayData> {
  const answer = page.waitForResponse((response) => response.url().includes(`/calendar/day`) && response.url().includes(`date=${date}`), FIRST);
  await page.goto(`/agenda?fecha=${date}&vista=${view}`);
  const data = (await (await answer).json()) as DayData;
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
  await settle(page);
  return data;
}

test("las horas con el equipo ocupado no se ofrecen", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  const date = await dayOf(page);
  const { appointments } = await openDay(page, date, "day");
  const services = [...new Set(appointments.flatMap(({ serviceIds }) => serviceIds))];
  // Quien tiene menos citas ese día: le quedan horas libres.
  const load = new Map<string, number>();
  for (const { barberId } of appointments) load.set(barberId, (load.get(barberId) ?? 0) + 1);
  const [barberId] = [...load].sort((a, b) => a[1] - b[1])[0];
  const open = async (items: unknown[]) => {
    await page.unroute(/\/service-resources/);
    await page.route(/\/service-resources/, (route) => route.fulfill({ json: { items }, headers: CORS }));
    await page.goto(`/cita/nueva?fecha=${date}&barbero=${barberId}&servicios=${services[0]}`);
    await expect(page.getByRole("radio", { name: / con / }).first()).toBeVisible(FIRST);
    await settle(page);
    return page.getByRole("radio", { name: / con / }).count();
  };
  const free = await open([]);
  const limited = await open([{ id: "r", name: "Vaporizador", description: "", units: 1, serviceIds: [services[0]] }]);
  await page.screenshot({ path: info.outputPath("horas.png") });
  expect(limited).toBeLessThan(free);
});

test("los filtros por servicio y cliente se ven y se quitan de un toque", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  await openDay(page, await dayOf(page), "list");
  const all = await events(page).count();
  await page.getByRole("button", { name: /^Filtros/ }).last().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("hoja.png") });
  await page.getByRole("combobox", { name: "Servicio" }).last().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("servicios.png") });
  const option = page.getByRole("checkbox", { name: /[1-9]\d* citas?/ }).first();
  const name = (await option.getAttribute("aria-label"))?.split(",")[0] ?? "";
  await option.click();
  await page.getByRole("button", { name: /^Listo/ }).last().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("elegido.png") });
  await page.getByRole("button", { name: /^(Ver \d+|Listo)/ }).last().click();
  const chip = page.getByRole("button", { name: `Quitar ${name}`, exact: true });
  await expect(chip).toBeVisible();
  await settle(page);
  const some = await events(page).count();
  expect(some).toBeGreaterThan(0);
  expect(some).toBeLessThan(all);
  await page.screenshot({ path: info.outputPath("filtrada.png") });
  // Sigue puesto al cambiar de vista.
  await chooseView(page, "Día");
  await expect(chip).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("rejilla.png") });
  await chip.click();
  await expect(chip).toHaveCount(0);
});

test("un bloqueo de cada semana se crea, se edita y se quita", async ({ page }, info) => {
  test.setTimeout(90_000);
  page.on("dialog", (dialog) => void dialog.accept());
  const note = `Curso ${Date.now()}`;
  await openAgenda(page, OWNER);
  const { appointments } = await openDay(page, await dayOf(page), "day");
  await page.goto(`/cita/bloquear?fecha=2027-08-11&barbero=${appointments[0].barberId}`);
  await page.getByRole("button", { name: /^Bloquear toda su jornada/ }).click(FIRST);
  await page.getByRole("combobox", { name: "Repetición" }).last().click();
  await settle(page);
  await page.getByText("Semanalmente", { exact: true }).last().click();
  await expect(page.getByLabel(/^Fecha de fin/).last()).toContainText(/2028/);
  await page.getByTestId("bloqueo-descripcion").fill(note);
  await settle(page);
  await page.screenshot({ path: info.outputPath("repetido.png") });
  await page.getByRole("button", { name: "Crear bloqueo" }).last().click();
  await expect(page.getByText("Bloqueo creado").first()).toBeVisible();

  // El miércoles siguiente también está, y se edita desde ahí.
  await openDay(page, "2027-08-18", "day");
  await page.goto(`/agenda?fecha=2027-08-18&vista=day&barbero=${appointments[0].barberId}`);
  await page.getByRole("button", { name: new RegExp(note) }).last().click(FIRST);
  await expect(page.getByTestId("bloqueo-editar")).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("ficha.png") });
  await page.getByTestId("bloqueo-editar").click();
  await expect(page.getByTestId("bloqueo-descripcion")).toHaveValue(note, FIRST);
  await expect(page.getByRole("button", { name: "Guardar cambios" }).last()).toBeDisabled();
  await page.getByTestId("bloqueo-descripcion").fill(`${note} avanzado`);
  await page.screenshot({ path: info.outputPath("editar.png") });
  await page.getByRole("button", { name: "Guardar cambios" }).last().click();
  await expect(page.getByText("Bloqueo guardado").first()).toBeVisible();
  await expect(page.getByText(`«${note} avanzado»`)).toBeVisible();
  await page.getByRole("button", { name: /Más/ }).last().click();
  await settle(page);
  await page.getByText("Quitar el bloqueo", { exact: true }).last().click();
  await expect(page.getByText("Bloqueo quitado").first()).toBeVisible();
});

test("las citas enlazadas se reconocen en la lista, en la ficha y en la rejilla", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  const date = await dayOf(page);
  // La demo no siempre trae un grupo ese día: se enlazan dos en la respuesta.
  await page.route(/\/calendar\/day/, async (route) => {
    const response = await route.fetch();
    const data = (await response.json()) as DayData;
    const live = data.appointments.filter(({ status }) => status === "scheduled").slice(0, 2);
    await route.fulfill({ response, json: { ...data, appointments: data.appointments.map((item) => ({ ...item, linkId: live.some(({ id }) => id === item.id) ? "lnk_e2e" : null })) } });
  });
  await openDay(page, date, "list");
  const linked = page.getByRole("button", { name: /cita 1 de 2 enlazadas/ }).last();
  await expect(linked).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("lista.png") });
  await linked.click();
  await expect(page.getByText("Citas enlazadas · 2", { exact: true })).toBeVisible(FIRST);
  await page.getByText(/^Total de las enlazadas/).scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("ficha.png") });
  await page.getByRole("button", { name: "Ver en la agenda" }).click();
  await expect(page.getByRole("button", { name: "Quitar Citas enlazadas" })).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("rejilla.png") });
});

test("el asistente entiende una cita escrita y abre el alta con todo puesto", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  await choose(page, "Asistente del día");
  await expect(page.getByTestId("asistente-texto")).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("asistente.png"), fullPage: true });
  await expect(page.getByRole("button", { name: "Revisar y agendar" })).toBeDisabled();
  await page.getByTestId("asistente-texto").fill("Corte pasado mañana a las 4");
  await expect(page.getByText(/^Entendí: .*4:00/)).toBeVisible();
  await page.screenshot({ path: info.outputPath("entendido.png") });
  await page.getByRole("button", { name: "Revisar y agendar" }).click();
  await expect(page.getByTestId("cita-servicios-campo")).toContainText(/corte/i, FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("alta.png") });
});

test("si la lista de espera falla, el asistente lo dice y deja reintentar", async ({ page }, info) => {
  await openAgenda(page, OWNER);
  await page.route(/\/waitlist/, (route) => route.fulfill({ status: 500, json: { code: "server", message: "Algo falló." }, headers: CORS }));
  await page.goto("/agenda/asistente");
  await expect(page.getByRole("button", { name: "Intentar de nuevo" })).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("error.png") });
  await page.unroute(/\/waitlist/);
  await page.getByRole("button", { name: "Intentar de nuevo" }).click();
  await expect(page.getByRole("button", { name: "Intentar de nuevo" })).toHaveCount(0, FIRST);
});

for (const role of [
  { name: "recepción", phone: FRONT_DESK, edits: true },
  { name: "barbero por comisión", phone: COMMISSION_BARBER, edits: false },
  { name: "barbero en renta", phone: RENT_BARBER, edits: false },
] as const) {
  test(`${role.name}: el asistente abre y editar un bloqueo es de quien arregla la agenda`, async ({ page }, info) => {
    await openAgenda(page, role.phone);
    const answer = page.waitForResponse((response) => response.url().includes("/calendar/blocks"), FIRST);
    await page.goto("/agenda/ausencias");
    const { items } = (await (await answer).json()) as { items: { id: string; status?: string }[] };
    const block = items.find(({ id, status }) => !id.startsWith("blk_abs_") && status !== "pending");
    if (block) {
      await page.goto(`/agenda/bloqueo/${block.id}`);
      if (role.edits) await expect(page.getByTestId("bloqueo-editar")).toBeVisible(FIRST);
      else {
        await page.waitForLoadState("networkidle");
        await expect(page.getByTestId("bloqueo-editar")).toHaveCount(0);
      }
    }
    await page.goto("/agenda/asistente");
    await expect(page.getByTestId("asistente-texto")).toBeVisible(FIRST);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: info.outputPath("asistente.png") });
  });
}
