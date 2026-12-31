import { expect, test, type Locator, type Page } from "@playwright/test";

import { OWNER, signIn } from "./session";

// Lo que en la web se hace con el ratón (arrastrar, estirar, clic derecho), con el dedo.
const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(500);
const appointments = (page: Page) => page.getByRole("button", { name: /^(?!Bloqueo,).*, \d+:\d+ .\. m\. a / });
const blocks = (page: Page) => page.getByRole("button", { name: /^Bloqueo,/ });
const option = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).last();

/** El próximo día que la barbería de la demo abre: los domingos no. */
function openDay(): string {
  const day = new Date();
  do day.setDate(day.getDate() + 1);
  while (day.getDay() === 0);
  return day.toLocaleDateString("sv");
}

async function openNextDay(page: Page) {
  // Si pisa a otra o cae fuera del horario, la dueña puede igual: en el navegador la alerta es la suya.
  page.on("dialog", (dialog) => void dialog.accept());
  await signIn(page, OWNER);
  await page.goto("/agenda");
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
  for (let step = 0; step < 7; step += 1) {
    await page.getByRole("button", { name: "Día siguiente" }).click();
    await page.waitForTimeout(1500);
    if ((await appointments(page).count()) && (await blocks(page).count())) return;
  }
  throw new Error("Ningún día de la semana tiene citas y bloqueos");
}

/** Mantiene la tarjeta y, si se pide, la lleva a otro lado antes de soltar. */
async function hold(page: Page, card: Locator, dx = 0, dy = 0) {
  await card.scrollIntoViewIfNeeded();
  await settle(page);
  const box = (await card.boundingBox())!;
  const x = box.x + Math.min(60, box.width / 2);
  const y = box.y + Math.min(18, box.height / 2);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(500);
  if (dx || dy) await page.mouse.move(x + dx, y + dy, { steps: 8 });
  await page.waitForTimeout(100);
  await page.mouse.up();
  await settle(page);
}

test("un bloqueo: mantener da sus acciones y arrastrarlo pregunta a qué días va", async ({ page }, info) => {
  await openNextDay(page);
  await hold(page, blocks(page).first());
  await expect(option(page, "Editar el bloqueo")).toBeVisible();
  await expect(option(page, "Cambiar duración")).toBeVisible();
  await page.screenshot({ path: info.outputPath("bloqueo-menu.png") });
  await page.keyboard.press("Escape");
  await settle(page);
  await page.reload();
  await expect(blocks(page).first()).toBeVisible(FIRST);
  await settle(page);
  await hold(page, blocks(page).first(), 0, 60);
  await page.screenshot({ path: info.outputPath("bloqueo-mover.png") });
  await option(page, /^Solo este/).click();
  await expect(page.getByText("Bloqueo movido")).toBeVisible();
});

test("una cita: estirarla con el dedo cambia cuánto dura", async ({ page }, info) => {
  await openNextDay(page);
  const card = appointments(page).first();
  await hold(page, card);
  await option(page, "Cambiar duración").click();
  await settle(page);
  await option(page, "Estirar con el dedo").click();
  await settle(page);
  const grip = page.getByTestId("tirador-end");
  await expect(grip).toBeVisible();
  await page.screenshot({ path: info.outputPath("tiradores.png") });
  const box = (await grip.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 32, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByText("Duración cambiada")).toBeVisible();
});

test("con el equipo lado a lado, arrastrar de lado la pasa a otra persona", async ({ page }, info) => {
  await openNextDay(page);
  await page.getByRole("tab", { name: "Todo el equipo" }).click();
  await settle(page);
  await hold(page, appointments(page).first(), 136, 0);
  await page.screenshot({ path: info.outputPath("otra-persona.png") });
  await expect(page.getByText("Cita movida")).toBeVisible();
});

test("en la lista, mantener una cita da las mismas acciones; y la persona tiene las suyas", async ({ page }, info) => {
  await openNextDay(page);
  const face = page.getByRole("tab", { name: /^Andrés/ });
  await hold(page, face);
  await expect(option(page, "Crear bloque de tiempo")).toBeVisible();
  await page.screenshot({ path: info.outputPath("persona.png") });
  await page.goto(`/agenda?vista=list&fecha=${openDay()}`);
  const row = page.getByRole("button", { name: /\d+:\d+ .\. m\. · / }).first();
  await expect(row).toBeVisible(FIRST);
  await settle(page);
  await hold(page, row);
  await expect(option(page, "Abrir ficha del cliente")).toBeVisible();
  await page.screenshot({ path: info.outputPath("lista-menu.png") });
});

test("al arrastrar hasta el borde de abajo, la agenda corre sola", async ({ page }, info) => {
  await openNextDay(page);
  const card = appointments(page).first();
  await card.scrollIntoViewIfNeeded();
  await settle(page);
  const box = (await card.boundingBox())!;
  // La hora de la izquierda se mueve con la agenda.
  const hour = page.getByText(/^12 p. m.$/).first();
  const before = (await hour.boundingBox())!.y;
  await page.mouse.move(box.x + 60, box.y + 18);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.move(box.x + 60, page.viewportSize()!.height - 20, { steps: 10 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: info.outputPath("borde.png") });
  expect((await hour.boundingBox())!.y).toBeLessThan(before - 60);
  await page.mouse.up();
  await expect(page.getByText("Cita movida")).toBeVisible();
});
