import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { docsHomeSearch } from "./helpers";
import { FOUNDATION_PAGES } from "../src/docs/foundationPages";

const CATALOG: { components: { id: string }[] } = JSON.parse(readFileSync("ai-tools/catalog.json", "utf8"));

/**
 * Auditoría de márgenes internas.
 *
 * Recorre toda la documentación y busca contenido —texto, botones, campos—
 * pegado al borde interior de un contenedor con borde o sombra: el síntoma de
 * "esta card no tiene padding". Mide el rectángulo real de los glifos, no la
 * caja de su elemento, porque la celda de una tabla toca el borde del
 * contenedor por definición mientras su texto no lo hace.
 *
 * Existe porque cuatro casos así llegaron a producción a la vez: un pie de
 * card sin padding lateral, el vacío de un gráfico con `p-0`, el error de otro
 * sin márgenes y una etiqueta larga saliéndose de su tarjeta de métrica.
 */
function auditPage() {
  const flags: Record<string, unknown>[] = [];
  const root = document.querySelector("main") ?? document.body;
  const cls = (el: Element) => (typeof el.className === "string" ? el.className : "").slice(0, 150);

  const containers = [...root.querySelectorAll<HTMLElement>("*")].filter((el) => {
    const cs = getComputedStyle(el);
    const radius = Number.parseFloat(cs.borderTopLeftRadius) || 0;
    // Un borde transparente solo reserva sitio para el foco: no hay marco que ver.
    const visibleBorder = !/(^transparent$|, 0\)$|\/ 0\)$)/.test(cs.borderTopColor);
    const bordered = (Number.parseFloat(cs.borderTopWidth) || 0) > 0 && cs.borderTopStyle !== "none" && visibleBorder;
    const shadowed = cs.boxShadow !== "none";
    const r = el.getBoundingClientRect();
    /*
     * Un contenedor que recorta su contenido es un visor, no una card: una
     * fila a medio salir por el borde no es un fallo de márgenes internas.
     * Cuenta tanto el que tiene scroll como el marco de alto fijo que esconde
     * lo que desborda —los marcos de las demos de pantalla completa.
     */
    const scrolls = /(auto|scroll)/.test(cs.overflowY + cs.overflowX);
    const clips = /hidden/.test(cs.overflowY + cs.overflowX) && el.scrollHeight > el.clientHeight + 2;
    return radius >= 8 && (bordered || shadowed) && !scrolls && !clips && r.width >= 110 && r.height >= 48;
  });

  for (const el of containers) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const bw = (side: string) => Number.parseFloat(cs.getPropertyValue(`border-${side}-width`)) || 0;
    const box = { top: r.top + bw("top"), right: r.right - bw("right"), bottom: r.bottom - bw("bottom"), left: r.left + bw("left") };

    // Hijos que cuentan como contenido: texto visible y controles.
    // Para el texto medimos el rectángulo de los glifos (un Range), no la caja
    // de su elemento: la celda de una tabla toca el borde del contenedor por
    // definición, pero su texto no si la celda tiene su propio padding.
    const leaves: { rect: DOMRect; owner: Element; label: string; fills?: { x: boolean; y: boolean }; inGrid?: boolean }[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent?.trim() ?? "";
      if (text.length < 2 || !node.parentElement) continue;
      const owner = getComputedStyle(node.parentElement);
      // Una etiqueta en posición absoluta va sobre el borde a propósito (los radios, un distintivo).
      if (owner.visibility === "hidden" || owner.position === "absolute") continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      leaves.push({ rect: range.getBoundingClientRect(), owner: node.parentElement, label: `"${text.slice(0, 28)}"` });
    }
    for (const control of el.querySelectorAll("button, input, select, textarea, [role=tab], [role=radio], [role=switch]")) {
      leaves.push({
        rect: control.getBoundingClientRect(),
        owner: control,
        label: `<${control.tagName.toLowerCase()}> ${cls(control).slice(0, 40)}`,
        /*
         * Un control que abarca el contenedor entero es una fila, no una
         * pieza suelta: la cabecera clicable de una tarjeta plegable, la
         * franja horaria de un calendario, una opción de lista. Su margen va
         * por dentro, y su texto ya se audita por su cuenta con el Range de
         * arriba, así que su caja no se acusa.
         */
        fills: {
          x: control.getBoundingClientRect().width >= box.right - box.left - 2,
          y: control.getBoundingClientRect().height >= box.bottom - box.top - 2,
        },
        /*
         * La celda de una rejilla o de una tabla también va a sangre: la
         * última columna toca el borde derecho y la última fila el de abajo
         * por definición, igual que un `<td>`. Lo que no puede tocar el borde
         * es su texto, y ese se mide aparte.
         */
        inGrid: (() => {
          let hop: Element | null = control;
          while (hop && hop !== root) {
            if (/^(grid|inline-grid|table|table-row|table-cell|table-row-group)$/.test(getComputedStyle(hop).display)) return true;
            if (hop === el) break;
            hop = hop.parentElement;
          }
          return false;
        })(),
      });
    }

    for (const leaf of leaves) {
      // Si el contenido está dentro de otro contenedor con borde interno, ese
      // contenedor es el responsable: no acusamos al de fuera.
      let hop: Element | null = leaf.owner;
      let nested = false;
      while (hop && hop !== el) {
        const hcs = getComputedStyle(hop);
        /*
         * Cualquier caja intermedia que recorte —con scroll o escondiendo lo
         * que desborda— es la dueña del borde contra el que cae el contenido,
         * así que el de fuera no responde por él. Antes solo se miraba
         * `overflow: hidden` en el eje resumido, y una demo con scroll propio
         * dentro de un marco acusaba al marco.
         */
        const clipping = /(hidden|auto|scroll)/.test(hcs.overflowX + hcs.overflowY);
        if ((Number.parseFloat(hcs.borderTopWidth) || 0) > 0 || hcs.boxShadow !== "none" || clipping) nested = true;
        hop = hop.parentElement;
      }
      if (nested) continue;

      const lr = leaf.rect;
      if (lr.width < 4 || lr.height < 4) continue;
      const gaps = { left: lr.left - box.left, right: box.right - lr.right, top: lr.top - box.top, bottom: box.bottom - lr.bottom };
      // Un control que llena el contenedor en un eje es una fila o una celda
      // de rejilla: va a sangre por definición y su margen es interno. Su
      // texto se sigue midiendo por separado, que es lo que de verdad no
      // puede tocar el borde.
      if (leaf.fills?.x || leaf.fills?.y || leaf.inGrid) continue;
      const flush = Object.entries(gaps).filter(([, gap]) => gap > -6 && gap < 3);
      if (!flush.length) continue;
      flags.push({
        container: `${el.tagName.toLowerCase()}.${cls(el)}`,
        child: leaf.label,
        sides: flush.map(([side, gap]) => `${side}:${Math.round(gap)}`).join(" "),
      });
    }
  }
  // Un hallazgo por contenedor + lado, para no repetir cada celda de una tabla.
  const seen = new Set<string>();
  return flags.filter((f) => {
    const key = `${f.container}|${f.sides}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/*
 * Las rutas salen de los datos, no del menú ni de las páginas de grupo: la navegación son botones con
 * `onNavigate`, y un grupo ya no tiene página propia (lleva a su primer componente). El catálogo lista
 * todos los componentes y `npm run check` falla si se queda viejo.
 */
const ROUTES = [
  "#/",
  ...FOUNDATION_PAGES.map((page_) => `#/foundations/${page_.id}`),
  ...CATALOG.components.map((component) => `#/components/${component.id}`),
];
/** Son casi 300 páginas: en cuatro partes a la vez tardan lo que una. */
const PARTS = 4;

test("la auditoría de márgenes mira toda la doc", () => {
  // Si la lista se queda corta, dejaría de mirar la mayor parte en silencio: por eso el número es una aserción.
  expect(ROUTES.length).toBeGreaterThan(250);
});

for (let part = 0; part < PARTS; part += 1) test(`ningún contenido queda pegado al borde de su contenedor (${part + 1} de ${PARTS})`, async ({ page }) => {
  test.setTimeout(600_000);
  const routes = ROUTES.filter((_, index) => index % PARTS === part);
  await page.addInitScript(() => {
    localStorage.setItem("thema-theme", JSON.stringify({ preset: "premium", mode: "light", radius: "md", density: "normal" }));
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/docs#/");

  // La doc se compila a demanda: la primera pantalla tarda bastante más que las siguientes.
  await expect(docsHomeSearch(page)).toBeVisible({ timeout: 30_000 });

  const report: Record<string, unknown[]> = {};
  for (const route of routes) {
    const before = await page.evaluate(() => document.querySelector("main h1")?.textContent ?? null);
    const moves = await page.evaluate((r) => {
      const changes = location.hash !== r;
      location.hash = r;
      return changes;
    }, route);
    // Hasta que el título sea el de la página nueva: con un tiempo fijo se llegaba a medir la anterior.
    await page.waitForFunction(({ previous, changes }) => {
      const title = document.querySelector("main h1")?.textContent;
      return Boolean(title) && (!changes || title !== previous);
    }, { previous: before, changes: moves }, { timeout: 30_000 });
    await page.waitForTimeout(320);
    /*
     * Espera a que terminen las animaciones de entrada antes de medir. Sin
     * esto, una fila a medio entrar aparecía "pegada al borde" según el
     * momento exacto de la captura —la página de Motion, que va precisamente
     * de animaciones, fallaba de forma intermitente—. Las infinitas (la malla
     * de IA) se excluyen: nunca terminan.
     */
    await page.evaluate(async () => {
      const finite = document
        .getAnimations()
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity);
      await Promise.all(finite.map((animation) => animation.finished.catch(() => undefined)));
    });
    const flags = await page.evaluate(auditPage);
    if (flags.length) report[route] = flags;
  }
  expect(report, `Contenido pegado al borde:\n${JSON.stringify(report, null, 2)}`).toEqual({});
});
