import { expect, test } from "@playwright/test";
import { collapseMenu, login } from "./helpers";

const RAIL = '[aria-label="Navegación compacta"]';

test.describe("Menú lateral", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);
    await collapseMenu(page);
    await expect(page.locator(RAIL)).toBeVisible();
  });

  test("el rail no se mueve al abrir y cerrar el panel", async ({ page }) => {
    const rail = page.locator(RAIL);
    const antes = await rail.boundingBox();

    await rail.getByLabel("Expandir menú").click();
    await expect(page.getByRole("button", { name: "Contraer menú" })).toBeVisible();
    const durante = await rail.boundingBox();

    await page.getByRole("button", { name: "Contraer menú" }).click();
    await expect(rail.getByLabel("Expandir menú")).toBeVisible();
    const despues = await rail.boundingBox();

    // El rail conserva posición y ancho en los tres momentos: es lo que se
    // rompía cuando un único elemento animaba su ancho.
    expect(durante).toEqual(antes);
    expect(despues).toEqual(antes);
    expect(antes?.width).toBe(64);
  });

  test("el panel se despliega a 240px y empuja el contenido", async ({ page }) => {
    // El panel de chat también es un <aside>: aquí se mide el del menú.
    const panel = page.locator('aside:not([data-testid="chat-panel"])');
    await expect(panel).toHaveCSS("width", "240px");

    // Colapsado: el panel está fuera salvo el ancho del rail.
    const spacer = panel.locator("xpath=..");
    await expect(spacer).toHaveCSS("width", "64px");

    await page.locator(RAIL).getByLabel("Expandir menú").click();
    await expect(spacer).toHaveCSS("width", "240px");
    // Ya desplegado, el panel entra en su sitio: pegado al borde, sin aire.
    const caja = await panel.boundingBox();
    expect(caja?.x).toBe(0);
  });

  test("una sección sin hijos navega desde el rail", async ({ page }) => {
    // "Clientes" es una hoja: navega directo.
    await page.locator(RAIL).getByLabel("Clientes").click();
    await expect(page).toHaveURL(/\/clientes/);
    // El rail sigue ahí y marca la sección activa.
    await expect(page.locator(RAIL).getByLabel("Clientes")).toHaveAttribute("aria-current", "page");
  });

  test("cada sección del rail navega directo, sin desplegables intermedios", async ({ page }) => {
    const rail = page.locator(RAIL);
    await rail.getByLabel("Servicios").click();
    await expect(page).toHaveURL(/\/servicios/);

    await rail.getByLabel("Productos").click();
    await expect(page).toHaveURL(/\/productos/);
  });

  test("el rail ofrece cada sección con su etiqueta accesible", async ({ page }) => {
    const rail = page.locator(RAIL);
    for (const etiqueta of ["Métricas", "Calendario", "Clientes", "Sistema de diseño"]) {
      await expect(rail.getByLabel(etiqueta)).toBeVisible();
    }
    // Y el conmutador de modo y el feedback siguen alcanzables.
    await expect(rail.getByLabel("Espacio de trabajo")).toBeVisible();
    await expect(rail.getByLabel("Clipper")).toBeVisible();
    await expect(rail.getByLabel("Comentarios")).toBeVisible();
  });
});

test.describe("Menú lateral con teclado", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);
    // El Tab arranca en lo primero de la página, no donde lo dejó el login.
    await page.getByRole("link", { name: "Saltar al contenido" }).focus();
  });

  test("plegar y desplegar lleva el foco al botón que lo deshace", async ({ page }) => {
    const collapse = page.getByRole("button", { name: "Contraer menú" });
    const expand = page.getByRole("button", { name: "Expandir menú" });
    await page.keyboard.press("Tab");
    await expect(collapse).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(expand).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(collapse).toBeFocused();
  });

  test("con el panel abierto, el Tab no pasa por el rail y todo enseña su foco", async ({ page }) => {
    for (let step = 0; step < 24; step++) {
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(async () => {
        const active = document.activeElement as HTMLElement;
        // El anillo entra con una transición: se mide cuando ya llegó, no a medio camino.
        await Promise.allSettled(active.getAnimations().map((animation) => animation.finished));
        const style = getComputedStyle(active);
        // El vidrio también es un `box-shadow`: solo cuenta un anillo, sin desplazar ni difuminar y con grosor.
        const ringed = style.boxShadow.split(/,(?![^(]*\))/).some((shadow) => !/, 0\)/.test(shadow) && / 0px 0px 0px [1-9][\d.]*px\s*$/.test(shadow));
        const outlined = style.outlineStyle !== "none" && !/, 0\)$/.test(style.outlineColor);
        return { name: active.getAttribute("aria-label") ?? active.innerText, inRail: !!active.closest('[aria-label="Navegación compacta"]'), visible: outlined || ringed };
      });
      expect(focus, `parada ${step + 1}`).toMatchObject({ inRail: false, visible: true });
    }
  });
});

test.describe("La cuenta y su contexto en la cabecera", () => {
  test("el chip dice en qué sucursal estás y deja cambiarla", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);

    // Está en la cabecera: no hace falta desplegar el menú para verlo. El
    // chip lleva la foto, el nombre y, debajo, «sucursal · rol»; el tipo
    // ("Sucursal") se lee en el `aria-label` y dentro, al abrir.
    const chip = page.getByTestId("shell-avatar");
    await expect(chip).toHaveAttribute("aria-label", /Sucursal: Massachusetts/);
    await expect(chip).toContainText("Massachusetts");

    await chip.click();
    await expect(page.getByText("Sucursal", { exact: true })).toBeVisible();
    // Un negocio con locales no vende licencias: el menú es identidad y cambio.
    await expect(page.getByText("Licencias")).toHaveCount(0);

    await page.getByTestId("company-switch").hover();
    await expect(page.getByRole("menu", { name: "Cambiar de sucursal" })).toBeVisible();
    await page.getByRole("menuitem", { name: /North Carolina/ }).click();
    await expect(page.getByTestId("shell-avatar")).toContainText("North Carolina");
  });

  test("el mismo menú cambia el rol y enseña el correo", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);

    const chip = page.getByTestId("shell-avatar");
    // La cuenta de pruebas entra como dueña (Owner) desde que hay roles por barbería.
    await expect(chip).toHaveAttribute("aria-label", /Rol: Owner/);
    await expect(chip).toContainText("Owner");

    await chip.click();
    await expect(page.getByText("admin@thema.dev")).toBeVisible();
    await page.getByRole("menuitemradio", { name: /Recepción/ }).click();
    await expect(page.getByTestId("shell-avatar")).toContainText("Recepción");
  });

  test("la configuración cuelga de la marca del sidebar, no del menú de navegación", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);
    // El menú ya arranca desplegado, con la marca a la vista.
    await expect(page.locator(RAIL).getByLabel("Configuración")).toHaveCount(0);
    await page.getByTestId("workspace-menu-trigger").click();
    // Tema e idioma cuelgan del mismo menú, bajo «Personalización», junto a los ajustes.
    await expect(page.getByTestId("personalization-switch")).toBeVisible();
    // Los ajustes van agrupados en submenús; «Propinas» cuelga de «Cobros».
    await page.getByRole("menuitem", { name: "Cobros" }).hover();
    await expect(page.getByRole("menuitem", { name: "Propinas" })).toBeVisible();
    await page.getByTestId("settings-all").click();
    await expect(page).toHaveURL(/\/configuracion/);
    await expect(page.getByRole("heading", { name: "Configuración", level: 1 })).toBeVisible();
  });
});

test.describe("Navegación anidada", () => {
  // El árbol con secciones anidadas vive en la demo del sistema de diseño;
  // la navegación de la app es plana.
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 1000 });
    await page.goto("/docs#/components/app-sidebar");
    // La doc se compila a demanda en desarrollo: esperar a que su cabecera
    // exista es más fiable que un tiempo fijo.
    await expect(page.getByRole("button", { name: /Buscar en el sistema/i })).toBeVisible({ timeout: 30_000 });
    await page.waitForTimeout(600);
  });

  test("cerrado, basta pasar el puntero para ver segundo y tercer nivel", async ({ page }) => {
    const idx = await page.evaluate(() => {
      const rails = [...document.querySelectorAll('[aria-label="Navegación compacta"]')];
      return rails.findIndex((r) => getComputedStyle(r.parentElement!).pointerEvents !== "none");
    });
    expect(idx).toBeGreaterThanOrEqual(0);
    const rail = page.locator('[aria-label="Navegación compacta"]').nth(idx);
    await rail.scrollIntoViewIfNeeded();
    // La página de documentación sigue asentándose (gráficos diferidos); si el
    // layout se mueve bajo el puntero, el menú se cierra solo.
    await page.waitForTimeout(500);

    // Sin clic: solo el puntero encima abre el segundo nivel. El menú se
    // cierra solo si el puntero sale, así que reintentamos el gesto entero
    // en vez de dar por hecho que el primer hover cae en el sitio.
    await expect(async () => {
      await rail.getByLabel("Dinero").hover();
      await expect(page.getByRole("menuitem", { name: "Transacciones" })).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15000 });

    // …y desde ahí, el tercero.
    await expect(async () => {
      await page.getByRole("menuitem", { name: "Transacciones" }).hover();
      await expect(page.getByRole("menuitem", { name: "Cobros de hoy" })).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15000 });
  });

  test("dentro de una sección se salta de hermano sin volver atrás", async ({ page }) => {
    const panel = page.locator("aside").filter({ hasText: "Dinero" }).first();
    await panel.getByRole("button", { name: "Dinero" }).first().click();
    await panel.getByRole("button", { name: "Transacciones" }).first().click();

    const switcher = page.getByTestId("drill-switcher").first();
    await expect(switcher).toContainText("Transacciones");
    await switcher.click();
    await page.getByRole("menuitem", { name: "Gastos" }).click();
    await expect(switcher).toContainText("Gastos");
  });
});

test.describe("Submenús", () => {
  /**
   * Un submenú debe abrirse al lado del menú que lo contiene, no encima.
   * Se montaban uno sobre otro porque el SubContent del primitivo no iba en
   * un portal y floating-ui lo colocaba contra su padre, no contra la
   * ventana.
   */
  test("el submenú de sucursales abre al lado, sin tapar al padre", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await login(page);
    await page.getByTestId("shell-avatar").click();
    await page.getByTestId("company-switch").hover();
    await expect(page.getByRole("menu", { name: "Cambiar de sucursal" })).toBeVisible();
    // El panel entra con un zoom del 95%: medir a media animación da una
    // caja más pequeña y desplazada.
    await page.waitForTimeout(400);

    const padre = await page.locator('[data-slot="dropdown-menu-content"]').first().boundingBox();
    const sub = await page.locator('[data-slot="dropdown-menu-sub-content"]').first().boundingBox();
    expect(padre).not.toBeNull();
    expect(sub).not.toBeNull();
    // El submenú empieza donde acaba el padre: ni lo pisa ni se le monta. El
    // menú de la cuenta vive en la esquina derecha, así que el submenú abre a
    // su izquierda; lo que importa es que las dos cajas no se solapen.
    const alLado = sub!.x >= padre!.x + padre!.width || sub!.x + sub!.width <= padre!.x;
    expect(alLado).toBe(true);
  });
});
