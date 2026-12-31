import { signIn } from "./session";
import { expect, test, type Page } from "@playwright/test";

const PIECES = ["clipper-orb", "ai-spark-glyph", "ai-analyzing-state", "ai-generated-badge", "ai-insight-card", "ai-panel", "chat-action-card", "chat-question-card", "chat-composer", "chat-thread", "chat-screen", "chat-voice-mode"];
const FIRST = { timeout: 30_000 };

const field = (page: Page) => page.getByLabel("Pregunta a Clipper");
const shot = async (page: Page, path: string) => {
  await page.waitForTimeout(500);
  await page.screenshot({ path });
};

test("con la sesión abierta no hay Clipper, tampoco con un enlace: todavía es de ejemplo", async ({ page }, info) => {
  await signIn(page);
  await page.goto("/clipper");
  await expect(page.getByRole("heading", { name: "Inicio" }).first()).toBeVisible(FIRST);
  await expect(page.getByRole("tab", { name: "Clipper" })).toHaveCount(0);
  await expect(field(page)).toHaveCount(0);
  await shot(page, info.outputPath("sin-clipper.png"));
});

test("preguntar, seguir con una sugerencia y volver a la conversación", async ({ page }, info) => {
  // Como en la doc, que es donde se ve.
  await page.addInitScript(() => void Object.assign(window, { __VAHO_EMBED__: true }));
  await page.goto("/clipper");
  await expect(page.getByRole("button", { name: "Hablar con Clipper" })).toBeVisible(FIRST);
  await field(page).fill("¿Quién no vino esta semana?");
  await page.getByRole("button", { name: "Enviar", exact: true }).click();
  await expect(page.getByLabel("Clipper está razonando")).toBeVisible();
  await expect(page.getByRole("button", { name: "Detener" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copiar" })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("Sin confirmar")).toBeVisible();
  await shot(page, info.outputPath("respuesta.png"));

  await page.getByRole("button", { name: "Confirmar las citas de mañana" }).click();
  await expect(page.getByLabel(/^Tú: Confirmar las citas/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Copiar" })).toHaveCount(2, { timeout: 10_000 });

  await page.getByRole("button", { name: "Conversaciones anteriores" }).click();
  await expect(page.getByText("Hoy", { exact: true })).toBeVisible();
  await shot(page, info.outputPath("historial.png"));
  await page.getByRole("button", { name: /^¿Quién no vino/ }).click();
  await expect(page.getByLabel(/^Tú: Confirmar las citas/)).toBeVisible();
});

test("una pregunta de Clipper se contesta tocando y se pliega", async ({ page }, info) => {
  await page.goto("/piezas/chat-screen");
  await page.getByRole("button", { name: /^Prepara un mensaje/ }).click(FIRST);
  const option = page.getByRole("button", { name: "Los nuevos de este mes" });
  await expect(option).toBeVisible({ timeout: 10_000 });
  await shot(page, info.outputPath("pregunta.png"));
  await option.click();
  await expect(page.getByRole("button", { name: "Respondiste: Los nuevos de este mes" })).toBeVisible();
  await expect(page.getByText(/dejé en borrador/)).toBeVisible({ timeout: 10_000 });
});

test("detener deja lo que se alcanzó a ver, y corregir vuelve a preguntar", async ({ page }) => {
  await page.goto("/piezas/chat-screen");
  await page.getByRole("button", { name: /^¿Quién no vino/ }).click(FIRST);
  await page.getByRole("button", { name: "Detener" }).click();
  await expect(page.getByText("Respuesta detenida")).toBeVisible();

  const box = (await page.getByLabel(/^Tú: ¿Quién no vino/).boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
  await page.getByText("Editar", { exact: true }).click();
  await expect(page.getByText(/Corrige tu mensaje/)).toBeVisible();
  await field(page).fill("¿Qué huecos quedan el sábado?");
  await page.getByRole("button", { name: "Enviar", exact: true }).click();
  await expect(page.getByLabel(/^Tú: ¿Quién no vino/)).toHaveCount(0);
  await expect(page.getByText("Huecos libres el sábado")).toBeVisible({ timeout: 10_000 });
});

test("si se sube a releer, ofrece ir al final", async ({ page }, info) => {
  await page.goto("/piezas/chat-thread");
  const last = page.getByRole("button", { name: "Aplicar" });
  await expect(last).toBeInViewport(FIRST);
  await page.mouse.move(180, 400);
  await page.mouse.wheel(0, -600);
  const jump = page.getByRole("button", { name: "Ir al final" });
  await expect(jump).toBeVisible();
  await shot(page, info.outputPath("arriba.png"));
  await jump.click();
  await expect(last).toBeInViewport();
  await expect(jump).toHaveCount(0);
});

test("la voz oye, contesta y deja interrumpir; sin permiso queda escribir", async ({ page }, info) => {
  await page.goto("/piezas/chat-voice-mode");
  await expect(page.getByText("Di lo que necesitas")).toBeVisible(FIRST);
  await expect(page.getByText("«¿Quién no vino esta semana?»")).toBeVisible();
  await expect(page.getByText("Clipper responde")).toBeVisible({ timeout: 10_000 });
  await shot(page, info.outputPath("voz-respuesta.png"));
  await page.getByRole("button", { name: "Interrumpir y hablar" }).click();
  await expect(page.getByRole("button", { name: "Pausar" })).toBeVisible();
  await page.getByRole("button", { name: "Sin permiso" }).click();
  await expect(page.getByText("Clipper no puede oírte")).toBeVisible();
  await shot(page, info.outputPath("voz-permiso.png"));
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme });
    for (const id of PIECES) {
      test(`${id}: cabe a 375 y no falla`, async ({ page }, info) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error" && /React|prop/.test(message.text())) errors.push(message.text().slice(0, 200));
        });
        await page.goto(`/piezas/${id}`);
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(900);
        expect(errors).toEqual([]);
        await expect(page.getByText(/Todavía no hay demo/)).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
        await page.screenshot({ path: info.outputPath(`${id}.png`) });
      });
    }
  });
}
