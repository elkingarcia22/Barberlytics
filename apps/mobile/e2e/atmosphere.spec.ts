import { expect, test, type Page } from "@playwright/test";

const PIECES = ["halo", "vapor", "vignette", "grain", "enter", "barber-glyph", "logo-motion", "border-beam", "moving-border-beam"];
const FIRST = { timeout: 30_000 };

const offsets = (page: Page) => page.getByTestId("moving-border-beam").locator("rect").evaluateAll((rects) => rects.map((rect) => getComputedStyle(rect).strokeDashoffset + rect.getAttribute("stroke-dashoffset")));

test("el haz de IA corre al pensar y se para en reposo", async ({ page }) => {
  await page.goto("/piezas/moving-border-beam");
  await expect(page.getByTestId("moving-border-beam").locator("rect")).toHaveCount(13, FIRST);
  const before = await offsets(page);
  await expect.poll(() => offsets(page)).not.toEqual(before);
  await page.getByText("En reposo").click();
  await expect(page.getByTestId("moving-border-beam").locator("rect")).toHaveCount(1);
});

test("con «Reducir movimiento» no corre", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/piezas/border-beam");
  await expect(page.getByTestId("border-beam").locator("rect")).toHaveCount(1, FIRST);
});

test("el pelo cae, no estorba al dedo y se va", async ({ page }, info) => {
  await page.goto("/piezas/hair-burst");
  await expect(page.getByTestId("hair-burst")).toBeVisible(FIRST);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: info.outputPath("hair-burst.png") });
  await page.getByRole("button", { name: "Repetir" }).click();
  await expect(page.getByTestId("hair-burst")).toHaveCount(0, { timeout: 8000 });
});

test("la entrada espera con el logo y vuelve", async ({ page }) => {
  await page.goto("/piezas/vapor");
  await page.getByRole("button", { name: "Entrar" }).click(FIRST);
  await expect(page.getByRole("progressbar", { name: "Entrando" })).toBeVisible();
  await expect(page.getByRole("progressbar")).toHaveCount(0, { timeout: 6000 });
});

for (const id of PIECES) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${id} en ${colorScheme}: cabe a lo ancho y no da errores`, async ({ page }, info) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.emulateMedia({ colorScheme });
      await page.goto(`/piezas/${id}`);
      await expect(id === "enter" ? page.getByText("Corte y barba") : page.getByTestId(id).first()).toBeAttached(FIRST);
      await page.waitForTimeout(900);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await page.screenshot({ path: info.outputPath(`atm-${id}-${colorScheme}.png`) });
      expect(errors).toEqual([]);
    });
  }
}
