import { expect, test, type Page } from "@playwright/test";

/** Todas las propiedades calculadas de un árbol, elemento por elemento. */
async function styles(page: Page, selector: string, only = "*") {
  // Quietas: una animación a medio camino da un valor distinto cada vez.
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  return page.locator(selector).evaluate((root, filter) => {
    return [...root.querySelectorAll(filter)].map((element) => {
      const computed = getComputedStyle(element);
      const entries = [...computed].filter((name) => !name.startsWith("--")).map((name) => [name, computed.getPropertyValue(name)]);
      return { element: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ""} ${element.getAttribute("class") ?? ""}`.slice(0, 90), values: Object.fromEntries(entries) as Record<string, string> };
    });
  }, only);
}

type Styles = Awaited<ReturnType<typeof styles>>;

/** Las diferencias en una línea cada una, para que el fallo diga qué cambió. */
function differences(before: Styles, after: Styles): string[] {
  if (before.length !== after.length) return [`${before.length} elementos → ${after.length}`];
  return before.flatMap((entry, i) =>
    Object.keys(entry.values)
      .filter((name) => entry.values[name] !== after[i].values[name])
      .map((name) => `${entry.element} · ${name}: ${entry.values[name]} → ${after[i].values[name]}`)
  );
}

async function open(page: Page, query = "") {
  await page.goto(`/?${query}`);
  await page.locator("html[data-ready]").waitFor({ state: "attached" });
  if (!query.includes("vaho=0")) await page.locator("#empty").waitFor();
  await page.evaluate(() => document.fonts.ready);
}

for (const dark of ["0", "1"]) {
  const mode = dark === "1" ? "oscuro" : "claro";

  test(`la app no cambia al cargar Vaho (${mode})`, async ({ page }) => {
    await open(page, `vaho=0&dark=${dark}`);
    const before = await styles(page, "#legacy");
    await open(page, `dark=${dark}`);
    expect(differences(before, await styles(page, "#legacy"))).toEqual([]);
  });

  test(`Vaho no cambia dentro de la app (${mode})`, async ({ page }) => {
    await open(page, `host=0&dark=${dark}`);
    const alone = await styles(page, "#pieces", ".vaho");
    await open(page, `dark=${dark}`);
    const together = await styles(page, "#pieces", ".vaho");
    expect(alone.length).toBeGreaterThan(60);
    expect(differences(alone, together)).toEqual([]);
  });
}

test("lo que se abre encima también queda aislado y en su sitio", async ({ page }) => {
  await open(page);
  for (const id of ["popover", "menu", "select"]) {
    await page.locator(`#${id}`).click();
    const content = page.locator(`#${id}-content`);
    await expect(content).toBeVisible();
    const [trigger, box] = [(await page.locator(`#${id}`).boundingBox())!, (await content.boundingBox())!];
    // La lista del selector se abre encima de su botón; las demás, pegadas arriba o abajo.
    const gap = Math.max(box.y - trigger.y - trigger.height, trigger.y - box.y - box.height, 0);
    expect(gap, `${id} pegado a su botón`).toBeLessThan(24);
    await expect(content).not.toHaveCSS("background-color", "rgb(255, 0, 255)");
    await page.keyboard.press("Escape");
    await expect(content).toBeHidden();
  }
});

test("un modal de Vaho conserva lo que la app le mete adentro", async ({ page }) => {
  await open(page);
  await page.locator("#dialog").click();
  const dialog = page.locator("#dialog-content");
  await expect(dialog).toBeVisible();
  // Se espera a que llegue: medirlo en el primer cuadro de la apertura da el sitio de donde sale, no donde queda.
  await expect
    .poll(async () => {
      const box = (await dialog.boundingBox())!;
      return Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2);
    })
    .toBeLessThan(2);

  const pick = (root: string) => page.locator(root).evaluate((el) => ["h1", "p", "a", "ul", "input", "button", ".card", "td"].map((s) => {
    const c = getComputedStyle(el.querySelector(s)!);
    return [s, c.marginBottom, c.paddingTop, c.borderTopWidth, c.backgroundColor, c.textDecorationLine, c.listStyleType, c.borderRadius];
  }));
  expect(await pick("#inside")).toEqual(await pick("#legacy"));
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.locator("#dialog")).toBeFocused();
});

test("el panel lateral abre, deja escribir y cierra", async ({ page }) => {
  await open(page);
  await page.locator("#drawer").click();
  await page.locator("#drawer-input").fill("Arriendo");
  await expect(page.locator("#drawer-input")).toHaveValue("Arriendo");
  await page.keyboard.press("Escape");
  await expect(page.locator("#drawer-input")).toBeHidden();
});

test("ninguna clase de Vaho sale sin prefijo, y las de la app no se tocan", async ({ page }) => {
  await open(page);
  await page.locator("#dialog").click();
  const loose = await page.evaluate(() => {
    const own = new Set<string>();
    for (const sheet of document.styleSheets) for (const m of [...sheet.cssRules].map((r) => r.cssText).join("\n").matchAll(/\.vh-((?:\\.|[\w-])+)/g)) own.add(m[1].replace(/\\/g, ""));
    return [...document.querySelectorAll(".vaho")].flatMap((el) => [...el.classList].filter((name) => own.has(name)));
  });
  expect(loose).toEqual([]);
  await expect(page.locator("#outline")).toHaveClass(/(^| )btn-propio( |$)/);
});

test("sigue el modo oscuro de la app y no guarda nada", async ({ page }) => {
  await open(page);
  const background = () => page.locator("#card").evaluate((el) => getComputedStyle(el).backgroundColor);
  const light = await background();
  await page.evaluate(() => document.documentElement.classList.add("dark"));
  await expect.poll(background).not.toBe(light);
  await page.evaluate(() => document.documentElement.classList.remove("dark"));
  await expect.poll(background).toBe(light);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => /theme|locale/.test(key)))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.style.colorScheme)).toBe("");
});

test("habla el idioma de la app", async ({ page }) => {
  await open(page);
  const es = await page.locator("#pieces").innerText();
  await open(page, "lang=en");
  expect(await page.locator("#pieces").innerText()).not.toBe(es);
});

test("el botón acepta ref y el amarillo de marca", async ({ page }) => {
  await open(page);
  await page.locator("#primary").click();
  await expect(page).toHaveTitle("ref");
  await page.mouse.move(0, 0);
  await expect(page.locator("#primary")).toHaveCSS("background-color", "rgb(49, 101, 204)");
  // #F0B669 pasado a HSL y de vuelta: un punto de redondeo.
  await expect(page.locator("#accent")).toHaveCSS("background-color", "rgb(240, 181, 105)");
});

test("en un teléfono no se sale de la pantalla", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await open(page);
  expect(await page.locator("#pieces").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  await page.locator("#dialog").click();
  await expect
    .poll(async () => {
      const box = (await page.locator("#dialog-content").boundingBox())!;
      return box.x >= 0 && box.x + box.width <= 375;
    })
    .toBe(true);
});

test("la agenda se dibuja completa, con la cita en su hora y en su color", async ({ page }) => {
  await open(page);
  const agenda = page.locator("#agenda");
  const card = agenda.locator('[class*="schedule-color-1"]').first();
  await expect(card).toContainText("Camilo Torres");
  await expect(agenda.getByText("Mateo Ruiz").first()).toBeVisible();
  // Una hora a densidad normal son dos franjas de 56 px.
  const height = (await card.boundingBox())!.height;
  expect(height).toBeGreaterThan(90);
  expect(height).toBeLessThan(125);
  expect(await card.evaluate((el) => getComputedStyle(el).getPropertyValue("--schedule-color").trim())).not.toBe("");
});
