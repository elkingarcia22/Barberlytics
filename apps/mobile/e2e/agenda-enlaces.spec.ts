import { expect, test, type Page } from "@playwright/test";

import { COMMISSION_BARBER, OWNER, signIn } from "./session";

// Enlazar y separar citas a mano, y ver una ausencia sola en la rejilla: lo último de la agenda que estaba solo en la web.
const FIRST = { timeout: 30_000 };
const settle = (page: Page) => page.waitForTimeout(500);

async function openAgenda(page: Page, phone: string) {
  await signIn(page, phone);
  await page.goto("/agenda");
  await expect(page.getByRole("button", { name: "Día siguiente" })).toBeVisible(FIRST);
}
async function choose(page: Page, label: string) {
  await page.getByRole("button", { name: /Más/ }).last().click();
  await expect(page.getByText(label, { exact: true }).last()).toBeVisible(FIRST);
  await settle(page);
  await page.getByText(label, { exact: true }).last().click();
  await settle(page);
}
const nextOpenDay = () => {
  const date = new Date();
  // Dentro de dos semanas: otras pruebas cambian las citas de mañana.
  date.setDate(date.getDate() + 14);
  while (date.getDay() === 0) date.setDate(date.getDate() + 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

test("enlazar dos citas, deshacerlo, volver a enlazarlas y separarlas", async ({ page }, info) => {
  test.setTimeout(90_000);
  await openAgenda(page, OWNER);
  const date = nextOpenDay();
  const answer = page.waitForResponse((response) => response.url().includes("/calendar/day") && response.url().includes(`date=${date}`), FIRST);
  await page.goto(`/agenda?fecha=${date}&vista=list`);
  const { appointments } = (await (await answer).json()) as { appointments: { id: string; status: string; linkId?: string | null }[] };
  const free = appointments.find(({ status, linkId }) => status === "scheduled" && !linkId);
  expect(free).toBeDefined();
  await page.goto(`/agenda/${free!.id}?fecha=${date}`);
  await expect(page.getByTestId("cita-momento")).toBeVisible(FIRST);
  const title = page.getByText(/^Citas enlazadas · \d/);
  await expect(title).toHaveCount(0);

  await choose(page, "Enlazar con otra cita");
  await expect(page.getByRole("radio").first()).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("elegir.png") });
  await page.getByRole("radio").first().click();
  await expect(title).toBeVisible(FIRST);
  await settle(page);
  await page.screenshot({ path: info.outputPath("enlazada.png") });
  await page.getByText("Deshacer", { exact: true }).last().click();
  await expect(title).toHaveCount(0, FIRST);

  await choose(page, "Enlazar con otra cita");
  await page.getByRole("radio").first().click();
  await expect(title).toBeVisible(FIRST);
  await choose(page, "Desenlazar esta cita");
  await expect(page.getByText("Cita desenlazada").first()).toBeVisible(FIRST);
  await expect(title).toHaveCount(0, FIRST);
});

test("una ausencia por aprobar se ve sola en su día, y de ahí se vuelve a su ficha", async ({ page, browser }, info) => {
  test.setTimeout(90_000);
  // Cada repetición pide su propio miércoles: dos ausencias no se pueden pisar.
  const day = 7 + 7 * (info.repeatEachIndex % 4);
  const note = `Viaje ${Date.now()}`;
  await openAgenda(page, COMMISSION_BARBER);
  await page.goto(`/cita/ausencia?fecha=2027-07-${String(day).padStart(2, "0")}`);
  await page.getByText("Permiso", { exact: true }).last().click(FIRST);
  await page.getByTestId("ausencia-nota").fill(note);
  await page.getByRole("button", { name: "Guardar ausencia" }).click();
  await expect(page.getByText("Ausencia pedida: queda por aprobar").first()).toBeVisible();

  for (const colorScheme of ["light", "dark"] as const) {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, locale: "es-CO", colorScheme, baseURL: info.project.use.baseURL });
    const owner = await context.newPage();
    await openAgenda(owner, OWNER);
    await owner.goto("/agenda/ausencias");
    await owner.getByRole("button", { name: new RegExp(`Permiso.*\\b${day} jul 2027`) }).first().click(FIRST);
    await expect(owner.getByTestId("ausencia-ver")).toBeVisible(FIRST);
    await settle(owner);
    await owner.screenshot({ path: info.outputPath(`ficha-${colorScheme}.png`) });
    await owner.getByTestId("ausencia-ver").click();
    const chip = owner.getByRole("button", { name: "Quitar Solo esta ausencia" });
    await expect(chip).toBeVisible(FIRST);
    const ghost = owner.getByRole("button", { name: /Permiso · por aprobar/ }).last();
    await expect(ghost).toBeVisible(FIRST);
    await settle(owner);
    await owner.screenshot({ path: info.outputPath(`rejilla-${colorScheme}.png`) });
    // Al día siguiente ya no cae: se dice, en vez de dejar una rejilla apagada sin motivo.
    await owner.getByRole("button", { name: "Día siguiente" }).last().click();
    await expect(owner.getByText("Lo que buscas no cae en este día.").last()).toBeVisible(FIRST);
    await owner.getByRole("button", { name: "Día anterior" }).last().click();
    await ghost.click({ ...FIRST, position: { x: 40, y: 40 } });
    await expect(owner.getByText(`«${note}»`).last()).toBeVisible(FIRST);
    await owner.getByTestId("ausencia-ver").last().click();
    await chip.click(FIRST);
    await expect(chip).toHaveCount(0);
    await expect(ghost).toHaveCount(0);
    await context.close();
  }
});
