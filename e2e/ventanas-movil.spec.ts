import { expect, test, type Page } from "@playwright/test";
import { login } from "./helpers";

/** Las ventanas en un teléfono (docs/movil/REGLAS.md, regla 5): qué prometen todas, abiertas de verdad. */
test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
/** La primera carga compila a demanda y sola puede gastar los 30 s de siempre. */
test.describe.configure({ timeout: 60_000 });

const KEYBOARD = 320;

/** Anota desde dónde entra cada página de dentro: hacia adentro por la derecha, al volver por la izquierda. */
async function recordSlides(page: Page) {
  await page.evaluate(() => {
    const slides: string[] = [];
    Object.assign(globalThis, { slides });
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (Array.isArray(frames)) slides.push(String(frames[0].transform));
      return animate.call(this, frames, options);
    };
  });
  return () => page.evaluate(() => (globalThis as unknown as { slides: string[] }).slides.filter((from) => from.includes("100%")));
}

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

test("descartar lo pregunta la misma hoja, en su pie, y no otra ventana encima", async ({ page }) => {
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: "Crear cupón" }).click();
  const form = page.getByRole("dialog", { name: "Crear cupón" });
  await form.getByRole("textbox").first().fill("VERANO");
  await form.getByRole("button", { name: "Cancelar" }).click();
  const ask = page.locator('[data-compact-sheet] [role="alertdialog"]');
  // Pegada a los tres bordes de la hoja: es su pie, no una tarjeta flotando.
  await expect.poll(async () => { const box = await ask.boundingBox(); return box && [box.x, box.width, box.y + box.height].map(Math.round); }).toEqual([0, 375, 812]);
  // Con fondo propio: el vidrio de la hoja se lo quitaba y los botones no se leían.
  expect(await ask.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toMatch(/, 0(\.\d+)?\)$|transparent/);
});

test("una tarea sube desde abajo y un detalle entra de lado", async ({ page }) => {
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: "Crear cupón" }).click();
  await expect(page.locator('[data-compact-sheet="step"]')).not.toHaveCSS("animation-name", "compact-push-in");
  await page.goto("/clientes/metricas");
  await page.getByRole("button", { name: "Ver detalle: Clientes" }).click();
  await expect(page.locator('[data-compact-sheet="page"]')).toHaveCSS("animation-name", "compact-push-in");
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


/** `ModalShell size="full"` y lo que se arma con ella: tapa la pantalla de borde a borde, con su contenido a la vista. */
for (const { name, path, open, content } of [
  { name: "la ficha de un registro", path: "/docs#/components/record-modal", open: (page: Page) => page.locator("main button", { hasText: /Sede / }).first(), content: "p" },
  { name: "el mapa ampliado", path: "/docs#/components/heatmap-explorer", open: (page: Page) => page.getByTestId("heatmap-expand").first(), content: '[data-testid="heatmap-fullscreen"]' },
]) {
  test(`a pantalla completa, ${name} ocupa la pantalla y se ve`, async ({ page }) => {
    await page.goto(path);
    await open(page).click();
    const screen = page.locator('[data-compact-sheet="page"]');
    await expect.poll(async () => {
      const box = await screen.boundingBox();
      return box && [box.x, box.y, box.width, box.height].map(Math.round);
    }).toEqual([0, 0, 375, 812]);
    await expect(screen.locator(content).first()).toBeInViewport();
    await expectTouchable(page);
    await screen.getByRole("button", { name: "Volver" }).click();
    await expect(screen).toBeHidden();
  });
}

/**
 * El «atrás» del teléfono. Playwright no lo tiene: se imita con lo que hace el navegador, avisar solo por `CloseWatcher`.
 * La tecla Escape de verdad se frena antes de llegar a la página; la que manda la ventana sí pasa.
 */
async function withBackButton(page: Page) {
  await page.addInitScript(() => window.addEventListener("keydown", (event) => event.isTrusted && event.key === "Escape" && event.stopImmediatePropagation(), true));
  return () => page.keyboard.press("Escape");
}

test("«atrás» cierra la hoja de acciones y no cambia de pantalla ni de historial", async ({ page }) => {
  const back = await withBackButton(page);
  await page.goto("/servicios");
  const before = await page.evaluate(() => history.length);
  await page.getByRole("button", { name: /^Acciones de / }).first().click();
  await expect(page.locator('[data-compact-sheet="menu"]')).toBeVisible();
  await back();
  await expect(page.locator('[data-compact-sheet="menu"]')).toBeHidden();
  await expect(page).toHaveURL(/\/servicios$/);
  expect(await page.evaluate(() => history.length)).toBe(before);
});

test("«atrás» en un formulario pregunta antes de perder lo escrito, también dos veces seguidas", async ({ page }) => {
  const back = await withBackButton(page);
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: "Crear cupón" }).click();
  const form = page.getByRole("dialog", { name: "Crear cupón" });
  await form.getByRole("textbox").first().fill("VERANO");
  const ask = page.getByRole("alertdialog");
  await back();
  // Lista del todo: durante unos milisegundos Radix todavía tiene al formulario por la ventana de encima.
  await expect(ask).toHaveCSS("pointer-events", "auto");
  // Sin tocar nada en medio: se va la pregunta y el formulario sigue con lo escrito.
  await back();
  await expect(ask).toBeHidden();
  await expect(form.getByRole("textbox").first()).toHaveValue("VERANO");
  await back();
  await expect(ask).toBeVisible();
  await page.getByRole("button", { name: "Descartar" }).click();
  await expect(form).toBeHidden();
  await expect(page).toHaveURL(/\/configuracion\/cupones$/);
});

test("un segundo «atrás» pegado al primero cierra la pregunta aunque el equipo vaya lento", async ({ page }) => {
  await page.goto("/configuracion/cupones");
  await page.getByRole("button", { name: "Crear cupón" }).click();
  const form = page.getByRole("dialog", { name: "Crear cupón" });
  await form.getByRole("textbox").first().fill("VERANO");
  // El segundo cae justo al pintarse la pregunta, cuando el teclado todavía es del formulario.
  await page.evaluate(() => {
    const back = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    const painted = new Promise<void>((done) => {
      const observer = new MutationObserver(() => {
        if (document.querySelector<HTMLElement>('[role="alertdialog"][data-state="open"]')?.style.pointerEvents !== "auto") return;
        observer.disconnect();
        back();
        done();
      });
      observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    });
    back();
    return painted;
  });
  await expect(page.getByRole("alertdialog")).toBeHidden();
  await expect(form.getByRole("textbox").first()).toHaveValue("VERANO");
});

test("«atrás» en un cajón que vive en la dirección lo cierra; el siguiente vuelve a la pantalla de antes", async ({ page }) => {
  const back = await withBackButton(page);
  await page.goto("/servicios");
  await page.getByRole("button", { name: "Clientes" }).last().click();
  await expect(page).toHaveURL(/\/clientes/);
  await page.getByRole("list").getByRole("button").filter({ hasNotText: /^$/ }).first().click();
  const peek = page.locator('[data-compact-sheet="page"], [data-compact-sheet="step"]').first();
  await expect(peek).toBeVisible();
  const open = page.url();
  await back();
  await expect(peek).toBeHidden();
  expect(page.url()).not.toBe(open);
  await expect(page).toHaveURL(/\/clientes/);
  await page.goBack();
  await expect(page).toHaveURL(/\/servicios$/);
});

test("de la lista a la ficha se entra por la derecha y se vuelve por la izquierda", async ({ page }) => {
  await page.goto("/clientes");
  await page.getByRole("list").getByRole("button").filter({ hasNotText: /^$/ }).first().click();
  const full = page.getByRole("button", { name: /Abrir ficha/ }).or(page.getByRole("link", { name: /Abrir ficha/ })).first();
  await expect(full).toBeVisible();
  const slides = await recordSlides(page);
  await full.click();
  await expect(page).toHaveURL(/\/clientes\/[^/?]+/);
  await expect.poll(slides).toEqual(["translate3d(100%, 0, 0)"]);
  // Al pasar de lado nada ensancha la página.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.goBack();
  await expect.poll(slides).toEqual(["translate3d(100%, 0, 0)", "translate3d(-100%, 0, 0)"]);
});

for (const path of ["/servicios", "/gastos"]) {
  test(`el «⋮» de ${path} se toca en 44 px sin crecer ni robarle el toque a la fila`, async ({ page }) => {
    await page.goto(path);
    const trigger = page.getByRole("button", { name: /^Acciones de / }).first();
    await trigger.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const box = (await trigger.boundingBox())!;
    expect([box.width, box.height]).toEqual([28, 28]);
    const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const menu = page.locator('[data-compact-sheet="menu"]');
    // A 21 px del centro sigue siendo suyo, a cada lado; a 24 ya es de la fila.
    for (const [x, y] of [[-21, 0], [21, 0], [0, -21], [0, 21]]) {
      await page.touchscreen.tap(center.x + x, center.y + y);
      await expect(menu).toBeVisible();
      await menu.getByRole("button", { name: "Cancelar" }).tap();
      await expect(menu).toBeHidden();
    }
    const isOwn = (dx: number, dy: number) => trigger.evaluate((element, [x, y]) => element.contains(document.elementFromPoint(x, y)), [center.x + dx, center.y + dy]);
    expect(await Promise.all([isOwn(-24, 0), isOwn(24, 0), isOwn(0, -24), isOwn(0, 24)])).toEqual([false, false, false, false]);
  });
}

test("en los ajustes, el interruptor va a la derecha de su nombre", async ({ page }) => {
  await page.goto("/docs#/components/settings");
  const toggles = page.locator("main").getByRole("switch");
  // En frío, el servidor de desarrollo puede tardar más de 20 s en servir la doc entera.
  test.setTimeout(90_000);
  await expect(toggles.first()).toBeVisible({ timeout: 60_000 });
  const misplaced = await toggles.evaluateAll((elements) => elements.flatMap((element) => {
    const label = document.querySelector<HTMLElement>(`label[for="${element.id}"]`);
    if (!label) return [];
    const [name, control] = [label.getBoundingClientRect(), element.getBoundingClientRect()];
    return control.left >= name.right && Math.abs(control.top - name.top) < 24 ? [] : [label.innerText];
  }));
  expect(misplaced).toEqual([]);
});

test("«atrás» en una cita vuelve de a un paso: de la página de dentro a la cita, y de la cita a la agenda", async ({ page }) => {
  const back = await withBackButton(page);
  await page.goto("/calendario");
  const appointment = page.getByRole("button", { name: /^Abrir (?!Almuerzo).+, \d/ }).first();
  const nextDay = page.getByRole("button", { name: "Día siguiente" });
  // La barbería de la demo cierra los domingos: se avanza hasta un día con citas.
  await expect(async () => {
    if (!(await appointment.isVisible())) await nextDay.click();
    await expect(appointment).toBeVisible({ timeout: 1500 });
  }).toPass();
  await appointment.click();
  const window = page.locator('[data-compact-sheet="page"]');
  const activity = window.getByRole("button", { name: "Actividad de la cita" });
  const slides = await recordSlides(page);
  await activity.click();
  await expect(window.getByRole("heading", { name: "Actividad de la cita" })).toBeVisible();
  await back();
  await expect(activity).toBeVisible();
  expect(await slides()).toEqual(["translate3d(100%, 0, 0)", "translate3d(-100%, 0, 0)"]);
  await back();
  await expect(window).toBeHidden();
  await expect(page).toHaveURL(/\/calendario/);
});
