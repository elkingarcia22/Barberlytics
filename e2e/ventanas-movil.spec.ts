import { expect, test, type Page } from "@playwright/test";
import { login } from "./helpers";

/** Las ventanas en un teléfono (docs/movil/REGLAS.md, regla 5): qué prometen todas, abiertas de verdad. */
test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

const KEYBOARD = 320;

/** Todo lo que se toca en la ventana de encima cabe, y el pie es una sola línea. */
async function expectFits(page: Page) {
  // Con reintento: la hoja tarda un momento en subir.
  const measure = () => page.evaluate(() => {
    const sheet = [...document.querySelectorAll<HTMLElement>("[data-compact-sheet]:not([data-covered])")].at(-1);
    if (!sheet) return ["no hay ventana"];
    const box = sheet.getBoundingClientRect();
    const buttons = [...sheet.querySelectorAll<HTMLElement>('[data-slot="sheet-footer"] button, [data-slot="dialog-footer"] button')].filter((button) => button.offsetWidth > 0);
    return [
      ...(box.left < -1 || box.right > window.innerWidth + 1 ? ["se sale de lado"] : []),
      ...(box.top < -1 || box.bottom > window.innerHeight + 1 ? ["se sale de alto"] : []),
      ...(new Set(buttons.map((button) => Math.round(button.getBoundingClientRect().top / 8))).size > 1 ? ["el pie va en dos filas"] : []),
      ...buttons.filter((button) => button.scrollWidth > button.clientWidth + 1).map((button) => `texto cortado: ${button.innerText}`),
    ];
  });
  await expect.poll(measure).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await login(page);
});

test("un formulario: «Cancelar» arriba, un botón abajo y pregunta antes de perder lo escrito", async ({ page }) => {
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: "Crear cupón" }).click();
  const form = page.getByRole("dialog", { name: "Crear cupón" });
  await expect(form.locator('[data-slot="sheet-footer"] button')).toHaveCount(1);
  await expectFits(page);

  await form.getByRole("textbox").first().fill("VERANO");
  await form.getByRole("button", { name: "Cancelar" }).click();
  await page.getByRole("button", { name: "Seguir aquí" }).click();
  await expect(form.getByRole("textbox").first()).toHaveValue("VERANO");
  await form.getByRole("button", { name: "Cancelar" }).click();
  await page.getByRole("button", { name: "Descartar" }).click();
  await expect(form).toBeHidden();
});

test("el pie sube con el teclado", async ({ page }) => {
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: "Crear cupón" }).click();
  const submit = page.getByRole("dialog").locator('[data-slot="sheet-footer"] button');
  await expect(submit).toBeVisible();
  // El teclado del teléfono no existe aquí: se imita lo que hace, encoger la parte visible de la ventana.
  await page.evaluate((keyboard) => {
    const viewport = window.visualViewport!;
    Object.defineProperty(viewport, "height", { configurable: true, value: window.innerHeight - keyboard });
    viewport.dispatchEvent(new Event("resize"));
  }, KEYBOARD);
  await expect.poll(async () => { const box = await submit.boundingBox(); return box ? box.y + box.height <= 812 - KEYBOARD : false; }).toBe(true);
});

test("una hoja que abre otra la reemplaza y vuelve", async ({ page }) => {
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: "Crear cupón" }).click();
  await page.getByRole("dialog").getByText("Selecciona fecha").first().click();
  await expect(page.locator("[data-compact-sheet][data-covered]")).toHaveCount(1);
  await expectFits(page);
  await page.locator("[data-compact-sheet]:not([data-covered])").getByRole("button", { name: "Volver" }).click();
  await expect(page.locator("[data-compact-sheet][data-covered]")).toHaveCount(0);
  await expect(page.getByRole("dialog", { name: "Crear cupón" })).toBeVisible();
});

test("una alerta: dos botones en una línea", async ({ page }) => {
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: /^Borrar / }).first().click();
  const [cancel, remove] = await page.getByRole("alertdialog").getByRole("button").evaluateAll((all) => all.map((button) => button.getBoundingClientRect().top));
  expect(cancel).toBe(remove);
});

test("un detalle ocupa la pantalla y tiene «Volver»", async ({ page }) => {
  await page.goto("/clientes/metricas");
  await page.getByRole("button", { name: "Ver detalle: Clientes" }).click();
  const detail = page.locator('[data-compact-sheet="page"]');
  await expect.poll(async () => (await detail.boundingBox())?.height).toBe(812);
  await detail.getByRole("button", { name: "Volver" }).click();
  await expect(detail).toBeHidden();
});

test("arrastrar la cabecera hacia abajo cierra la hoja", async ({ page }) => {
  await page.goto("/servicios");
  await page.getByRole("button", { name: /^Acciones de / }).first().click();
  const sheet = page.locator('[data-compact-sheet="menu"]');
  await expect(sheet).toBeVisible();
  // Quieta y pegada abajo: durante la entrada el asa todavía se mueve.
  await expect.poll(async () => { const box = await sheet.boundingBox(); return box && Math.round(box.y + box.height); }).toBe(812);
  const grip = (await sheet.locator('[data-slot="sheet-grip"]').boundingBox())!;
  await page.mouse.move(187, grip.y + 6);
  await page.mouse.down();
  await page.mouse.move(187, grip.y + 90, { steps: 4 });
  await page.mouse.move(187, grip.y + 260, { steps: 4 });
  await page.mouse.up();
  await expect(sheet).toBeHidden();
});

/** Lo que está bajo el dedo: en el centro de cada control de la ventana de encima tiene que estar ese control y no otro. */
async function expectTouchable(page: Page) {
  const covered = () => page.evaluate(() => {
    const sheet = [...document.querySelectorAll<HTMLElement>('[data-compact-sheet]:not([data-covered]):not([data-state="closed"])')].at(-1);
    if (!sheet) return ["no hay ventana"];
    if (sheet.getAnimations({ subtree: true }).some((animation) => animation.playState === "running" && animation.effect?.getComputedTiming().iterations !== Infinity)) return ["sigue entrando"];
    return [...sheet.querySelectorAll<HTMLElement>('button, a[href], [role^="menuitem"], [role="option"], input')].flatMap((control) => {
      const box = control.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const isOnScreen = box.width > 4 && box.height > 4 && x > 0 && x < innerWidth && y > 0 && y < innerHeight;
      if (!isOnScreen || control.closest('[inert], [aria-hidden="true"]') || getComputedStyle(control).pointerEvents === "none") return [];
      // Lo que el scroll dejó fuera de su caja no se ve: no cuenta.
      for (let box = control.parentElement; box && box !== sheet.parentElement; box = box.parentElement) {
        const edge = box.getBoundingClientRect();
        if (getComputedStyle(box).overflowY !== "visible" && (y < edge.top || y > edge.bottom || x < edge.left || x > edge.right)) return [];
      }
      const hit = document.elementFromPoint(x, y);
      const other = hit?.closest<HTMLElement>("button, a");
      const name = (element: HTMLElement) => element.getAttribute("aria-label") || element.innerText.trim() || element.tagName;
      return other && other !== control && !control.contains(other) && !other.contains(control) ? [`«${name(control)}» lo tapa «${name(other)}»`] : [];
    });
  });
  await expect.poll(covered).toEqual([]);
}

test("el «⋮» de una fila: tocar una opción la hace, no cancela", async ({ page }) => {
  await page.goto("/servicios");
  await page.getByRole("button", { name: /^Acciones de / }).first().click();
  await expectTouchable(page);
  await page.getByRole("dialog").getByRole("button", { name: "Editar" }).click();
  await expect(page.getByRole("dialog", { name: /Editar/ })).toBeVisible();
});

for (const { name, path, open } of [
  { name: "los filtros de una lista", path: "/servicios", open: (page: Page) => page.getByRole("button", { name: /^(Filtros|Opciones)/ }).first() },
  { name: "los filtros de Clientes", path: "/clientes", open: (page: Page) => page.getByRole("button", { name: /^(Filtros|Opciones)/ }).first() },
  { name: "un formulario", path: "/configuracion/cupones", open: (page: Page) => page.getByRole("button", { name: "Crear cupón" }) },
  { name: "un modal", path: "/docs#/components/modal-shell", open: (page: Page) => page.locator('main button[aria-haspopup="dialog"]').first() },
  { name: "un cajón", path: "/docs#/components/drawer-shell", open: (page: Page) => page.locator('main button[aria-haspopup="dialog"]').first() },
  { name: "un globo", path: "/docs#/components/popover", open: (page: Page) => page.locator('main button[aria-haspopup="dialog"]').first() },
  { name: "un menú", path: "/docs#/components/dropdown-menu", open: (page: Page) => page.locator('main button[aria-haspopup="menu"]').first() },
]) {
  test(`${name}: cada botón responde a su propio toque`, async ({ page }) => {
    await page.goto(path);
    await open(page).click();
    await expectTouchable(page);
  });
}
