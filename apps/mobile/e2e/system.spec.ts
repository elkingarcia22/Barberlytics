import { signIn } from "./session";
import { expect, test, type Page } from "@playwright/test";

const PIECES = ["upload-progress", "file-upload", "image-cropper", "camera-capture", "share-sheet", "offline-banner", "feedback-dialog", "feedback-campaign", "process-center", "notification-prompt", "biometric-gate", "quick-actions", "home-widget", "live-activity"];
const FIRST = { timeout: 30_000 };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

const shot = async (page: Page, path: string) => {
  await page.waitForTimeout(500);
  await page.screenshot({ path });
};

test("elegir una foto, verla en la lista y quitarla", async ({ page }) => {
  await page.goto("/piezas/file-upload");
  await page.getByRole("button", { name: "Agregar fotos del corte" }).click(FIRST);
  const chooser = page.waitForEvent("filechooser");
  await page.getByText("Elegir de Fotos").click();
  await (await chooser).setFiles({ name: "corte.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByText("corte.png")).toBeVisible();
  await page.getByRole("button", { name: "Quitar corte.png" }).click();
  await expect(page.getByText("corte.png")).toHaveCount(0);
});

test("un archivo que no es se rechaza diciendo por qué", async ({ page }, info) => {
  await page.goto("/piezas/file-upload");
  const button = page.getByRole("button", { name: "Elegir la lista del equipo" });
  await expect(button).toBeVisible(FIRST);
  const chooser = page.waitForEvent("filechooser");
  await button.click();
  await (await chooser).setFiles({ name: "contrato.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") });
  await expect(page.getByText(/no está permitido/)).toBeVisible();
  await shot(page, info.outputPath("rechazado.png"));
});

test("enviar comentarios desde «Más» pide un mínimo, dice que queda en el teléfono y sigue ahí al volver a abrir", async ({ page }, info) => {
  await signIn(page);
  await page.goto("/mas");
  await page.getByText("Enviar comentarios").click(FIRST);
  // Todavía no hay a dónde enviarlo: el botón y el aviso lo dicen.
  const send = page.getByRole("button", { name: "Guardar" });
  await send.click();
  await expect(page.getByText("Escribe al menos 5 caracteres.")).toBeVisible();
  await page.getByPlaceholder(/costó/).fill("No encuentro el botón de cobrar");
  await shot(page, info.outputPath("comentario.png"));
  await send.click();
  await expect(page.getByText("Comentario guardado en este teléfono")).toBeVisible();
  await expect(send).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("1 comentario guardado, sin enviar")).toBeVisible(FIRST);
  await shot(page, info.outputPath("comentario-guardado.png"));
});

test("sin conexión se dice; al volver se confirma y se quita", async ({ page }) => {
  await page.goto("/piezas/offline-banner");
  await expect(page.getByText(/Sin conexión\. Ves lo de las 9:40\. 2\scambios esperan\./)).toBeVisible(FIRST);
  await page.getByText("En línea", { exact: true }).click();
  await expect(page.getByText("De nuevo en línea.")).toBeVisible();
  await expect(page.getByText("De nuevo en línea.")).toHaveCount(0, { timeout: 4000 });
});

test("un proceso se sigue desde la cabecera y avisa al terminar", async ({ page }, info) => {
  await page.goto("/piezas/process-center");
  await page.getByRole("button", { name: "Subir una foto" }).click(FIRST);
  await page.getByRole("button", { name: "Procesos, 1 en curso" }).click();
  await expect(page.getByText("Subiendo la foto del corte").first()).toBeVisible();
  await shot(page, info.outputPath("hoja.png"));
  await expect(page.getByText("Lista en la ficha").first()).toBeVisible();
});

for (const scheme of ["light", "dark"] as const) {
  for (const piece of PIECES) {
    test(`${piece} en ${scheme === "light" ? "claro" : "oscuro"}`, async ({ page }, info) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(`/piezas/${piece}`);
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1200);
      expect(errors).toEqual([]);
      await page.screenshot({ path: info.outputPath(`system-${piece}-${scheme}.png`) });
    });
  }
}
