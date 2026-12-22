import { describe, expect, it, vi } from "vitest";
import { buildDocsIndex, DOCS_INDEX_FILE } from "../../../scripts/lib/docsIndex.mjs";
import { readFileSync } from "node:fs";
import { createDocsSearch } from "./docsSearch";
import { buildDocsDocuments } from "./documents";
import { PIECE_NAMES, understand } from "./concepts";
import { KNOWN_ANSWERS } from "./answers";
import pageSections from "./pageSections.json";

// Vitest vacía el CSS (`css: false`), también con `?raw`: aquí se lee del disco.
vi.mock("@/styles/tokens.css?raw", async () => ({ default: (await import("node:fs")).readFileSync("src/styles/tokens.css", "utf8") }));

const { search } = createDocsSearch();
/** Lo que se ve al buscar: la respuesta y lo primero de cada grupo. */
const ids = (query: string, count = 6) => {
  const { answer, groups } = search(query);
  return [...(answer ? [answer.source.id] : []), ...groups.flatMap((group) => group.hits.slice(0, count).map((hit) => hit.id))];
};
const topGroup = (query: string) => search(query).groups[0];

describe("el índice de las páginas", () => {
  it("está al día con el código (si falla: npm run docs:index)", () => {
    expect(readFileSync(DOCS_INDEX_FILE, "utf8")).toBe(buildDocsIndex(process.cwd()));
  });
  it("ninguna página se queda sin secciones", () => {
    expect(pageSections.filter((page) => page.sections.length === 0).map((page) => page.id)).toEqual([]);
  });
  it("no hay dos documentos con el mismo id", () => {
    const all = buildDocsDocuments().map((doc) => doc.id);
    expect(all.filter((id, index) => all.indexOf(id) !== index)).toEqual([]);
  });
});

describe("algo puntual", () => {
  it.each([
    ["button", "component:button"],
    ["botón", "component:button"],
    ["botones", "component:button"],
    ["Dialog", "component:dialog"],
    ["modal", "component:modal-shell"],
    ["cajón", "component:drawer-shell"],
    ["hoja inferior", "component:sheet"],
    ["casilla", "component:checkbox"],
    ["interruptor", "component:switch"],
    ["skeleton", "component:skeleton"],
    ["colores", "foundation:colors"],
    ["tipografía", "foundation:typography"],
    ["gestos", "foundation:gestures"],
    ["móvil", "foundation:mobile"],
    ["--duration-fast", "token:--duration-fast"],
  ])("«%s» encuentra %s", (query, id) => expect(ids(query)).toContain(id));
});

describe("dentro de cada sección", () => {
  it.each([
    ["hasta dónde llega el pulgar", "foundation:mobile/pulgar"],
    ["quién gana cuando dos gestos chocan", "foundation:gestures/quien-gana"],
    ["área segura", "foundation:spacing/movil/bordes"],
    ["resorte", "foundation:gestures/resortes"],
    ["curvas de animación", "foundation:motion/curvas"],
  ])("«%s» llega a %s", (query, id) => expect(ids(query)).toContain(id));
});

describe("móvil", () => {
  it.each(["botón en iPhone", "tabla en el celular", "gráfica en android", "select en la app", "formularios en móvil"])("«%s» pone Móvil primero", (query) => {
    expect(["movil", "respuestas"]).toContain(topGroup(query).id);
  });
  it("cuánto mide un botón en iPhone", () => {
    const { answer } = search("¿cuánto mide un botón en iPhone?");
    expect(answer?.title).toBe("Button · Medidas");
    expect(answer?.text).toMatch(/44/);
  });
});

describe("preguntas", () => {
  it.each([
    ["¿puedo usar un hex?", /No\. Usa las clases del tema/],
    ["cuándo vibra el teléfono", /algo pasó/],
    ["qué pasa con una tabla en el celular", /lista/],
    ["qué gestos hay en móvil", /Once/],
  ])("«%s»", (query, answer) => expect(search(query).answer?.text).toMatch(answer));

  it("compara dos piezas", () => {
    expect(search("diferencia entre modal y cajón").answer?.title).toBe("ModalShell o DrawerShell");
    expect(understand("modal vs drawer").compare).toEqual(["modal", "drawer"]);
  });
  it("una palabra suelta no es una pregunta", () => expect(search("botón").answer).toBeUndefined());
  it("cada respuesta conocida se encuentra con su propia pregunta", () => {
    for (const item of KNOWN_ANSWERS) expect(ids(item.question), item.question).toContain(`answer:${item.id}`);
  });
});

describe("escrito de cualquier manera", () => {
  it.each([["tipografai", "foundation:typography"], ["skeletno", "component:skeleton"], ["calendaroi", "component:calendar"]])("«%s» se corrige", (query, id) => {
    expect(ids(query)).toContain(id);
    expect(search(query).corrected).toBeTruthy();
  });
  it("lo que no existe no devuelve nada", () => expect(search("helicóptero").groups).toEqual([]));
});

it("cada nombre corriente lleva a una pieza que existe", () => {
  const all = new Set(buildDocsDocuments().map((doc) => doc.id));
  expect(Object.keys(PIECE_NAMES).filter((id) => !all.has(`component:${id}`))).toEqual([]);
});

it("responde en lo que se tarda en teclear", () => {
  search("calentar");
  const start = performance.now();
  for (const query of ["b", "bo", "bot", "boton", "boton en iphone"]) search(query);
  expect((performance.now() - start) / 5).toBeLessThan(120);
});
