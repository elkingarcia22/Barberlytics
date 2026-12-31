import { expect, test, type Page } from "@playwright/test";

import { OWNER, signIn } from "./session";

/** Salir dos veces seguidas: el dedo rebota, o el teléfono va lento y se toca otra vez. */
const FIRST = { timeout: 30_000 };
const QUESTION = "¿Descartar los cambios?";
const field = (page: Page) => page.getByRole("textbox").filter({ visible: true }).first();

/** Los dos toques llegan juntos, antes de que la app pinte nada entre medias. */
async function tapTwice(page: Page, name: string) {
  await page.getByRole("button", { name, exact: true }).filter({ visible: true }).last().evaluate((node: HTMLElement) => {
    node.click();
    node.click();
  });
}

/** Clientes y, encima, el formulario: si se sale de más, se acaba en Inicio. */
async function openForm(page: Page) {
  await signIn(page, OWNER);
  await page.goto("/clientes");
  await page.getByRole("button", { name: /Nuevo cliente|Crear cliente|Agregar cliente/ }).filter({ visible: true }).first().click(FIRST);
  await expect(field(page)).toBeVisible(FIRST);
  await page.waitForTimeout(500);
}

test("dos toques en «Cancelar» salen de una sola pantalla", async ({ page }) => {
  await openForm(page);
  await tapTwice(page, "Cancelar");
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(/\/clientes$/);
});

test("con cambios, dos toques en «Cancelar» preguntan una vez y no se pierde nada", async ({ page }) => {
  await openForm(page);
  await field(page).fill("Mateo");
  await tapTwice(page, "Cancelar");
  await expect(page.getByText(QUESTION)).toHaveCount(1);
  await page.getByText("Seguir aquí", { exact: true }).click();
  await expect(page.getByText(QUESTION)).toHaveCount(0);
  await expect(field(page)).toHaveValue("Mateo");
});

test("dos toques en «Descartar» salen de una sola pantalla", async ({ page }) => {
  await openForm(page);
  await field(page).fill("Mateo");
  await page.getByRole("button", { name: "Cancelar", exact: true }).filter({ visible: true }).last().click();
  await expect(page.getByText(QUESTION)).toBeVisible();
  await tapTwice(page, "Descartar");
  await page.waitForTimeout(1000);
  await expect(page).toHaveURL(/\/clientes$/);
});

test("dos veces «atrás» del teléfono con cambios: lo escrito sigue", async ({ page }) => {
  await openForm(page);
  await field(page).fill("Mateo");
  await page.evaluate(() => { history.back(); setTimeout(() => history.back(), 30); });
  await page.waitForTimeout(1200);
  await expect(field(page)).toHaveValue("Mateo");
});
