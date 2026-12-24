import { expect, test, type Locator, type Page } from "@playwright/test";
import { login } from "./helpers";

/**
 * El panel del agente (Clipper) se apoya en dos cosas que ya se rompieron una vez:
 *
 * 1. `ai-mesh-agent` solo aporta los tintes, así que el panel tiene que poner
 *    su propia superficie. Cuando esa clase se llamaba `bg-ai-mesh-agent`,
 *    tailwind-merge la consideraba del mismo grupo que `bg-surface` y
 *    descartaba una de las dos: el panel quedaba transparente.
 * 2. El acabado premium pintaba su barniz con `background-image` sobre
 *    `.shadow-card`, y como el panel lleva las dos clases, se comía la malla.
 *
 * En los dos casos el síntoma era el mismo: en oscuro desaparecía la gradación
 * que sí se veía en claro. Esta prueba mira el resultado, no las clases.
 *
 * La superficie se mide en la aplicación. En la ficha el panel vive dentro de la
 * tarjeta de la muestra, y una superficie dentro de otra no pone color propio
 * (regla 1 del vidrio, `atmosphere.css`): allí solo se mira la malla.
 */
const MESH_TINTS = 3;

async function openWithTheme(page: Page, mode: "dark" | "light") {
  await page.addInitScript((m) => {
    localStorage.setItem("thema-theme", JSON.stringify({ preset: "premium", mode: m, radius: "md", density: "normal" }));
  }, mode);
  await page.setViewportSize({ width: 1440, height: 1000 });
}

async function readBackground(panel: Locator) {
  await expect(panel).toBeVisible();
  return panel.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { color: cs.backgroundColor, tints: (cs.backgroundImage.match(/radial-gradient/g) ?? []).length };
  });
}

for (const mode of ["dark", "light"] as const) {
  test(`el panel del agente conserva superficie y gradación en ${mode}`, async ({ page }) => {
    // La primera carga compila a demanda: sola ya puede gastar los 30 s de siempre.
    test.slow();
    await openWithTheme(page, mode);
    await login(page);
    await page.getByRole("banner").getByRole("button", { name: "Ayuda" }).click();
    await page.getByRole("menuitem", { name: /Pregúntame/ }).click();

    const background = await readBackground(page.getByTestId("chat-panel"));

    // Una superficie de verdad debajo (nunca transparente) y los tintes de la malla encima.
    expect(background.color).not.toBe("rgba(0, 0, 0, 0)");
    expect(background.color).not.toBe("transparent");
    expect(background.tints).toBe(MESH_TINTS);
  });

  test(`AiAgentDrawer conserva la gradación en su ficha en ${mode}`, async ({ page }) => {
    test.slow();
    await openWithTheme(page, mode);
    await page.goto("/docs#/components/ai-agent-drawer");
    await expect(page.getByRole("heading", { name: "AiAgentDrawer", level: 1 })).toBeVisible({ timeout: 30_000 });
    // La ficha enseña más paneles abiertos y otras mallas: se mira solo el de «Pruébalo».
    const tryIt = page.locator("#pruebalo");
    await tryIt.getByRole("button", { name: "Abrir Agente IA" }).click();

    const background = await readBackground(tryIt.locator("[data-agent-panel-open] .ai-mesh-agent"));

    expect(background.tints).toBe(MESH_TINTS);
  });
}
