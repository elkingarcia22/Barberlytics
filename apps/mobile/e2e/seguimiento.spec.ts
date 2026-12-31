import { expect, test, type Page } from "@playwright/test";

import { ADMIN, COMMISSION_BARBER, FRONT_DESK, OWNER, RENT_BARBER, signIn } from "./session";

const FIRST = { timeout: 30_000 };
const LIST = "/mas/seguimiento";
const settle = (page: Page) => page.waitForTimeout(500);
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).filter({ visible: true });
const waiting = (page: Page) => page.getByTestId("seguimiento-por-aprobar");
async function open(page: Page, phone: string, path = LIST) {
  await signIn(page, phone);
  await page.goto(path);
}

const ROLES = [
  { name: "dueña", phone: OWNER, writes: true, numbers: true, money: true },
  { name: "administración", phone: ADMIN, writes: true, numbers: true, money: true },
  { name: "recepción", phone: FRONT_DESK, writes: false, numbers: true, money: false },
  { name: "barbero por comisión", phone: COMMISSION_BARBER, writes: false, numbers: false, money: true },
  { name: "barbero en renta", phone: RENT_BARBER, writes: false, numbers: false, money: true },
] as const;

for (const role of ROLES) {
  test(`${role.name}: ve y hace lo que le toca`, async ({ page }, info) => {
    await open(page, role.phone);
    await expect(page.getByText("Por hacer", { exact: true }).first()).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("por-hacer.png") });
    if (role.writes) await expect(waiting(page)).toBeVisible(FIRST);
    else {
      await expect(page.getByText(/dueño|administrador/i).filter({ visible: true }).first()).toBeVisible(FIRST);
      await expect(waiting(page)).toHaveCount(0);
    }
    await page.getByText("Resultados", { exact: true }).filter({ visible: true }).first().click();
    await settle(page);
    await page.screenshot({ path: info.outputPath("resultados.png") });
    await expect(page.getByText("Lo que dejaron", { exact: false }).filter({ visible: true })).toHaveCount(0); // las cifras viven en Métricas
  });
}

/** Abre el primer cliente de un grupo («Volver a llamar», «Llamar»). */
async function openFirstOf(page: Page, group: string) {
  await page.getByRole("radio", { name: new RegExp(`^${group}`) }).click();
  await page.getByRole("button", { name: /, .+ · / }).filter({ visible: true }).first().click();
  await expect(page.getByTestId("caso-ahora")).toBeVisible(FIRST);
}

test("se anota una llamada y el caso cambia", async ({ page }, info) => {
  await open(page, OWNER);
  await expect(waiting(page)).toBeVisible(FIRST);
  await openFirstOf(page, "Volver a llamar");
  await settle(page);
  await page.screenshot({ path: info.outputPath("caso.png"), fullPage: true });
  await button(page, /^Más acciones/).last().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("mas-acciones.png") });
  await page.getByText("Anotar llamada", { exact: true }).last().click();
  await expect(page.getByText("Cómo fue", { exact: true }).first()).toBeVisible(FIRST);
  await page.getByRole("radio").filter({ visible: true }).first().click();
  await settle(page);
  await page.screenshot({ path: info.outputPath("anotar.png") });
  const sent = page.waitForRequest((request) => request.url().endsWith("/contact") && request.method() === "POST");
  await button(page, "Anotar").click();
  expect((await sent).headers()["idempotency-key"]).toBeTruthy();
  await expect(page.getByTestId("caso-ahora")).toBeVisible();
  await settle(page);
  await page.screenshot({ path: info.outputPath("despues.png") });
});

test("los mensajes se leen, se confirman y se envían una sola vez", async ({ page }, info) => {
  const asked: string[] = [];
  let accept = false;
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void (accept ? dialog.accept() : dialog.dismiss());
  });
  const posts: (string | undefined)[] = [];
  page.on("request", (request) => request.url().endsWith("/follow-ups/batch") && posts.push(request.headers()["idempotency-key"]));

  await open(page, OWNER);
  await button(page, "Revisar y enviar").click();
  const send = button(page, /^Enviar \d+ mensajes$/);
  await expect(send).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("revisar.png") });
  const before = Number((await send.innerText()).match(/\d+/)?.[0]);
  await page.getByRole("checkbox").first().click();
  await expect(button(page, `Enviar ${before - 1} mensajes`)).toBeVisible();

  await send.click();
  await expect.poll(() => asked.length).toBe(1);
  expect(asked[0]).toContain("no se pueden retirar");
  expect(posts).toEqual([]);

  accept = true;
  await send.click();
  await expect(page.getByText(/1 mensaje por aprobar/).or(page.getByText(/mensajes? por aprobar/)).first()).toBeVisible(FIRST);
  await settle(page);
  expect(posts).toHaveLength(1);
  expect(posts[0]).toBeTruthy();
});

test("pausar y descartar: lo irreversible pregunta antes", async ({ page }) => {
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.accept();
  });
  await open(page, ADMIN);
  await openFirstOf(page, "Llamar");
  await button(page, /^Más acciones/).last().click();
  await page.getByText("Descartar", { exact: true }).last().click();
  await expect.poll(() => asked.length).toBe(1);
  await expect(button(page, /Reabrir|Volver a abrir/).first()).toBeVisible(FIRST);
});

test("si no carga, se dice y se puede reintentar", async ({ page }) => {
  await page.route("**/customers-v2/follow-ups?*", (route) => route.fulfill({ status: 500, contentType: "application/json", body: "{}" }));
  await open(page, OWNER);
  await expect(button(page, "Intentar de nuevo")).toBeVisible(FIRST);
});

for (const [size, width, dark] of [["320", 320, false], ["oscuro", 375, true]] as const) {
  test(`${size}: la lista, el caso y los mensajes caben a lo ancho`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 700 });
    if (dark) await page.emulateMedia({ colorScheme: "dark" });
    await open(page, OWNER);
    await expect(waiting(page)).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("lista.png") });
    await openFirstOf(page, "Llamar");
    await settle(page);
    await page.screenshot({ path: info.outputPath("caso.png") });
    await page.goto("/seguimiento/mensajes");
    await expect(button(page, /^Enviar/)).toBeVisible(FIRST);
    await settle(page);
    await page.screenshot({ path: info.outputPath("mensajes.png") });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("los mensajes de Momentos no se mezclan con los de Seguimiento", async ({ page }, info) => {
  await open(page, OWNER, "/seguimiento/mensajes?ambito=momentos");
  // La base es de toda la batería: si una campaña ya le escribió a ese cliente, la hoja dice que no queda ninguno.
  await expect(page.getByText(/Cumpleaños|Aniversario|Primera visita|Gracias|vencer|Visita número|No hay mensajes por aprobar/i).filter({ visible: true }).first()).toBeVisible(FIRST);
  await expect(page.getByText(/^(Van tarde|Se están yendo|Sin segunda visita|Para recuperar)$/).filter({ visible: true })).toHaveCount(0);
  await page.screenshot({ path: info.outputPath("momentos.png") });
});

test("recepción no abre los mensajes de Momentos", async ({ page }) => {
  await open(page, FRONT_DESK, "/seguimiento/mensajes?ambito=momentos");
  await expect(page.getByText("No tienes acceso")).toBeVisible(FIRST);
});
