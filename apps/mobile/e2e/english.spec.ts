import { expect, test, type Page } from "@playwright/test";

import { COMMISSION_BARBER, OWNER, signIn } from "./session";

// Con el teléfono en inglés, la app entera sale en inglés. Los datos de demo (nombres, servicios) son los de la barbería.
test.use({ locale: "en-US" });

const FIRST = { timeout: 30_000 };
/** Palabras que solo salen si un texto de la app se quedó en español. */
const SPANISH = /\b(Hoy|Ayer|Cobrar|Cobrado|Cuenta|Citas?|Clientes?|Agenda|Caja|Guardar|Buscar|Buenos|Buenas|Propinas?|Pagos?|Sin|Ver|desde|hasta|visitas?)\b/;

async function expectEnglish(page: Page) {
  const text = await page.locator("body").innerText();
  expect(text.split("\n").filter((line) => SPANISH.test(line))).toEqual([]);
}

test("la entrada pide el celular en inglés", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Send me the code" })).toBeVisible(FIRST);
  await page.screenshot({ path: info.outputPath("entrada.png") });
  await expectEnglish(page);
});

for (const { path, phone, title } of [
  { path: "/inicio", phone: OWNER, title: "Charged today" },
  { path: "/mas/caja", phone: OWNER, title: "What came in" },
  { path: "/agenda", phone: OWNER, title: "Today" },
  { path: "/agenda/dia", phone: OWNER, title: "Summary" },
  { path: "/agenda/asistente", phone: OWNER, title: "Book by typing" },
  { path: "/agenda/buscar", phone: OWNER, title: "Find an appointment" },
  { path: "/agenda/ajustes", phone: OWNER, title: "Color" },
  { path: "/agenda/espera", phone: OWNER, title: "Waitlist" },
  { path: "/agenda/ausencias", phone: OWNER, title: "Time off and blocks" },
  { path: "/clientes", phone: OWNER, title: "Clients" },
  { path: "/mas", phone: OWNER, title: "More" },
  { path: "/mas/metricas", phone: OWNER, title: "Dig deeper" },
  { path: "/mas/metricas/clientes", phone: OWNER, title: "Retention" },
  { path: "/mas/fidelizacion", phone: OWNER, title: "Loyalty" },
  { path: "/mas/fidelizacion/configurar", phone: OWNER, title: "Survey" },
  { path: "/ajuste-fidelizacion/momento/birthday", phone: OWNER, title: "Birthday" },
  { path: "/mas/seguimiento", phone: OWNER, title: "Results" },
  { path: "/mas/campanas", phone: OWNER, title: "Campaigns" },
  { path: "/campana/nueva", phone: OWNER, title: "New campaign" },
  { path: "/pago", phone: COMMISSION_BARBER, title: "My pay" },
]) {
  test(`${path} en inglés`, async ({ page }, info) => {
    await signIn(page, phone);
    await page.goto(path);
    await expect(page.getByText(title).filter({ visible: true }).first()).toBeVisible(FIRST);
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: info.outputPath("pantalla.png"), fullPage: true });
    await expectEnglish(page);
  });
}
