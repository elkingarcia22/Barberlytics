import { expect, test } from "@playwright/test";

const PIECES = [
  "action-fab", "action-rail-shell", "data-list-action-rail", "rail-button", "save-indicator", "action-footer", "settings-drawer", "task-panel", "ticket-card", "timeline", "attention-center",
  "attention-strip", "settings", "cover-hero", "info-card", "panel-box", "panel-card", "panel-question", "panel-subpage", "gallery", "image-grid", "media-preview", "preview-card", "drawer-section",
  "record-modal", "template-catalog-drawer", "inline-list", "panel-field", "template-tile", "carousel", "attachment-list", "file-preview", "action-tile",
];
const FIRST = { timeout: 30_000 };

test("al marcar una cita sale la barra y cancelar pregunta antes", async ({ page }, info) => {
  await page.goto("/piezas/data-list-action-rail");
  await page.getByText("Carlos Pérez").click(FIRST);
  await expect(page.getByText("1 seleccionada")).toBeVisible();
  await page.screenshot({ path: info.outputPath("barra.png") });
  // En la web, la confirmación es la del navegador.
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.accept();
  });
  await page.getByRole("button", { name: /^Cancelar/ }).click();
  await expect(page.getByText("1 seleccionada")).toHaveCount(0);
  expect(asked[0]).toContain("¿Cancelar las citas?");
});

test("los ajustes abren una regla, guardan y preguntan al salir con cambios", async ({ page }, info) => {
  await page.goto("/piezas/settings-drawer");
  await page.getByRole("button", { name: "Configurar clientes" }).click(FIRST);
  await page.getByText("Se está alejando").click();
  await page.getByText("60 días").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("regla.png") });
  await page.goBack();
  await expect(page.getByText("A los 60 días sin venir")).toBeVisible();
  await expect(page.getByText("Tienes cambios sin guardar").last()).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("ajustes.png") });
  const asked: string[] = [];
  page.on("dialog", (dialog) => {
    asked.push(dialog.message());
    void dialog.accept();
  });
  await page.getByText("Cancelar", { exact: true }).last().click();
  await expect(page.getByText("Tienes cambios sin guardar")).toHaveCount(0);
  expect(asked[0]).toContain("¿Descartar los cambios?");
});

test("el panel de cobro dice qué falta", async ({ page }, info) => {
  await page.goto("/piezas/task-panel");
  await page.getByText("Cobrar la cita").click(FIRST);
  await expect(page.getByText("Escribe cuánto recibiste")).toBeVisible();
  await page.getByPlaceholder("50000").fill("50000");
  await expect(page.getByText("Cobrar $ 45.000")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("cobro.png") });
});

test("por atender: tarjeta, tema, caso y la acción lo quita de la lista", async ({ page }, info) => {
  await page.goto("/piezas/attention-center");
  await page.getByTestId("attention").click(FIRST);
  await page.getByRole("button", { name: /^Se están alejando/ }).click();
  await expect(page.getByText("Mateo Vargas")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("casos.png") });
  await page.getByRole("button", { name: "Escribirle: Mateo Vargas" }).click();
  await expect(page.getByRole("button", { name: "Escribirle: Mateo Vargas" })).toHaveCount(0);
});

test("el visor abre en la foto tocada y se cierra", async ({ page }, info) => {
  await page.goto("/piezas/media-preview");
  await page.getByText("Ver las fotos").click(FIRST);
  await expect(page.getByText("2 de 6")).toBeVisible();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: info.outputPath("visor.png") });
  await page.getByRole("button", { name: "Cerrar" }).click();
  await expect(page.getByText("2 de 6")).toHaveCount(0);
});

test("el catálogo busca sin tildes, abre una plantilla y la usa", async ({ page }, info) => {
  await page.goto("/piezas/template-catalog-drawer");
  await page.getByText("Ver las plantillas").click(FIRST);
  await expect(page.getByText("Recomendada")).toBeVisible();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("catalogo.png") });
  await page.getByPlaceholder("Buscar una plantilla").fill("cumpleanos");
  await page.getByText("Saludo de cumpleaños").click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: info.outputPath("plantilla.png") });
  await page.getByText("Usar esta plantilla").click();
  await expect(page.getByText("Usar esta plantilla")).toHaveCount(0);
});

test("la ficha pasa al siguiente y dice cuál es", async ({ page }) => {
  await page.goto("/piezas/record-modal");
  await expect(page.getByText("2 de 4")).toBeVisible(FIRST);
  await page.getByRole("button", { name: "Cliente siguiente" }).click();
  await expect(page.getByText("3 de 4")).toBeVisible();
  await expect(page.getByText("Andrés Gómez")).toBeVisible();
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(scheme, () => {
    test.use({ colorScheme: scheme });
    for (const id of PIECES) {
      test(`${id}: cabe a 375 y no falla`, async ({ page }, info) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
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
