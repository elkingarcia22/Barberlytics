import { expect, test } from "@playwright/test";
import { collapseMenu, docsHomeSearch, login } from "./helpers";

/**
 * La documentación no tiene shell propio: monta el mismo `AdminShell` que la
 * aplicación, con el árbol de la doc, la búsqueda y los controles de tema en
 * las acciones del header. Estas pruebas fijan ese contrato —si alguien
 * vuelve a montar un menú o una cabecera aparte, fallan— sin atarse a la
 * estructura interna del sidebar, que evoluciona por su cuenta.
 */
/** Lo que tarda el paquete de la doc en compilarse y montar la cabecera. */
const DOCS_BOOT_TIMEOUT = 30_000;

test.describe("shell de la documentación", () => {
  // La espera del arranque (30 s) tiene que caber dentro del tiempo de la prueba.
  test.describe.configure({ timeout: DOCS_BOOT_TIMEOUT * 2 });

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 950 });
    await page.goto("/docs#/");
    // Espera determinista: el buscador del Inicio llega con la página, dentro
    // del shell, así que verlo garantiza que el shell y su atajo de teclado ya
    // están vivos. Con un `waitForTimeout` el ⌘K se perdía a veces.
    // En desarrollo, el paquete de la documentación se compila a demanda y
    // pesa más de un megabyte: con varios workers a la vez, el primero en
    // pedirlo espera bastante más que los 5s del timeout por defecto.
    await expect(docsHomeSearch(page)).toBeVisible({ timeout: DOCS_BOOT_TIMEOUT });
  });

  test("usa el menú, la cabecera y el pie del producto", async ({ page }) => {
    // El menú lateral del producto, no uno propio.
    await expect(page.locator("aside").first()).toBeVisible();
    // Las migas viven en el hueco que el shell reserva a la pantalla montada.
    await expect(page.getByLabel("Dónde estás")).toContainText("Inicio");
    // Pie del shell, con la marca de la configuración.
    await expect(page.getByRole("contentinfo")).toContainText("Vaho");
  });

  test("apaga el cromo que solo tiene sentido en la aplicación", async ({ page }) => {
    // Cabecera: nada de novedades, ayuda, notificaciones ni sesión.
    await expect(page.getByRole("button", { name: "Novedades" })).toHaveCount(0);
    await expect(page.getByLabel("Ayuda")).toHaveCount(0);
    await expect(page.getByLabel("Notificaciones")).toHaveCount(0);
    await expect(page.getByTestId("shell-avatar")).toHaveCount(0);
    // Menú: nada de menú de empresa ni conmutador de agente.
    await expect(page.getByRole("button", { name: "Espacio de trabajo", exact: true })).toHaveCount(0);
  });

  test("los fundamentos van agrupados en un acordeón", async ({ page }) => {
    const aside = page.locator("aside").first();
    const fundamentos = aside.getByRole("button", { name: "Fundamentos" });
    // Las filas de un acordeón cerrado siguen montadas (el shell anima la
    // altura del contenedor), así que lo que dice si está abierto es su
    // `aria-expanded`, no que el texto esté en el DOM.
    await expect(fundamentos).toHaveAttribute("aria-expanded", "false");
    await fundamentos.click();
    await expect(fundamentos).toHaveAttribute("aria-expanded", "true");
    // Y desde ahí se navega a cualquiera de sus páginas.
    await aside.getByText("Espaciado", { exact: true }).click();
    await expect(page).toHaveURL(/#\/foundations\/spacing/);
  });

  /**
   * El rail plegado tiene que dar salida a una sección con hijos: si no, esos
   * nodos quedan inalcanzables con el panel cerrado. La aplicación ya no tiene
   * ninguna —Servicios y Productos van sueltos—, así que el caso vive aquí.
   */
  test("una sección con hijos los ofrece al pasar el puntero", async ({ page }) => {
    const rail = page.locator('[aria-label="Navegación compacta"]');
    await collapseMenu(page);
    await expect(rail).toBeVisible();

    await expect(async () => {
      await rail.getByLabel("Fundamentos").hover();
      await expect(page.getByRole("menuitem", { name: "Temas" })).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15000 });

    await page.getByRole("menuitem", { name: "Temas" }).click();
    await expect(page).toHaveURL(/#\/foundations\/themes/);
  });

  test("las migas siguen a la ruta", async ({ page }) => {
    // Navegación dentro del documento (solo cambia el hash), como cuando se
    // elige un componente en el menú: la cabecera no se recarga.
    await page.evaluate(() => { window.location.hash = "#/components/button"; });
    await expect(page.getByRole("heading", { name: "Botón", level: 1 })).toBeVisible({ timeout: DOCS_BOOT_TIMEOUT });
    const crumbs = page.getByLabel("Dónde estás");
    await expect(crumbs).toContainText("Componentes");
    await expect(crumbs).toContainText(/Bot[oó]n|Button/);
  });

  test("la portada tiene un solo buscador, el grande, y responde en su sitio", async ({ page }) => {
    const headerTrigger = page.locator("header").getByRole("button", { name: /Buscar en el sistema/i });
    const search = docsHomeSearch(page);
    await expect(search).toHaveCount(1);
    await expect(headerTrigger).toHaveCount(0);
    await page.keyboard.press("/");
    await expect(search).toBeFocused();
    await search.fill("espaciado");
    await expect(page.getByRole("option", { name: /Espaciado/i }).first()).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    // Escape borra lo escrito y, ya vacío, cierra.
    await page.keyboard.press("Escape");
    await expect(search).toHaveValue("");
    await page.keyboard.press("Escape");
    await expect(search).not.toBeFocused();
    await expect(page.getByRole("option")).toHaveCount(0);
    await search.fill("espaciado");
    await page.getByRole("option", { name: /Espaciado/i }).first().click();
    await expect(page).toHaveURL(/#\/foundations\/spacing/);
    await expect(headerTrigger).toHaveCount(1);
  });

  test("la búsqueda del header abre la paleta del sistema y navega", async ({ page }) => {
    await page.evaluate(() => { window.location.hash = "#/components/button"; });
    await page.getByRole("button", { name: /Buscar en el sistema/i }).click();
    const input = page.getByRole("dialog").getByPlaceholder("Busca o pregunta algo");
    await expect(input).toBeVisible();
    await input.fill("espaciado");
    await page.getByRole("option", { name: /Espaciado/i }).first().click();
    await expect(page).toHaveURL(/#\/foundations\/spacing/);
    await expect(page.getByRole("heading", { name: "Espaciado", level: 1 })).toBeVisible();
  });

  test("el botón Aplicación sale a la aplicación de ejemplo", async ({ page }) => {
    // Tres cargas completas (doc, login y app) en una sola prueba: no caben en los 30 s de siempre.
    test.slow();
    const preview = page.getByRole("link", { name: /Aplicación/i });
    // El inicio de la app es Métricas (`/dashboard` quedó como redirección).
    await expect(preview).toHaveAttribute("href", "/metricas");
    // Con sesión entra directo al inicio de la app.
    await login(page);
    await page.goto("/docs#/");
    await page.getByRole("link", { name: /Aplicación/i }).click();
    // Carga completa de la app: con varios workers a la vez tarda más de 5 s.
    await expect(page).toHaveURL(/\/metricas/, { timeout: DOCS_BOOT_TIMEOUT });
    await expect(page.getByRole("button", { name: "Contraer menú" })).toBeVisible({ timeout: DOCS_BOOT_TIMEOUT });
  });

  test("sin sesión, Aplicación pasa antes por el login", async ({ page }) => {
    await page.getByRole("link", { name: /Aplicación/i }).click();
    // Es una carga completa de la app: la primera vez se compila a demanda y tarda más de 5 s.
    await expect(page).toHaveURL(/\/login/, { timeout: DOCS_BOOT_TIMEOUT });
  });

  test("⌘K va al buscador del Inicio y, en las demás páginas, abre la paleta", async ({ page }) => {
    await page.locator("body").press("ControlOrMeta+k");
    await expect(docsHomeSearch(page)).toBeFocused();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.evaluate(() => { window.location.hash = "#/components/button"; });
    await expect(page.locator("header").getByRole("button", { name: /Buscar en el sistema/i })).toBeVisible();
    await page.locator("body").press("ControlOrMeta+k");
    await expect(page.getByRole("dialog").getByPlaceholder("Busca o pregunta algo")).toBeVisible();
  });
});
