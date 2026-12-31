import { describe, expect, it, vi } from "vitest";
import { buildDocsIndex, DOCS_INDEX_FILE } from "../../../scripts/lib/docsIndex.mjs";
import { readFileSync } from "node:fs";
import { createDocsSearch, openDoc, prepareDocsSearch } from "./docsSearch";
import { buildDocsDocuments } from "./documents";
import { PIECE_NAMES, understand } from "./concepts";
import { KNOWN_ANSWERS } from "./answers";
import { ENGLISH_ANSWERS } from "./englishAnswers";
import { MISSING_PIECES } from "./missing";
import pageSections from "./pageSections.json";
import { ALL_ENTRIES } from "../registry";
import { MOBILE_ONLY_PIECES } from "../mobileOnly";
import { PAGE_NAMES } from "./concepts";

// Vitest vacía el CSS (`css: false`), también con `?raw`: aquí se lee del disco.
vi.mock("@/styles/tokens.css?raw", async () => ({ default: (await import("node:fs")).readFileSync("src/styles/tokens.css", "utf8") }));

const { search } = createDocsSearch();
/** Lo que se ve al buscar: la respuesta y lo primero de cada grupo. */
const ids = (query: string, count = 6) => {
  const { answer, groups } = search(query);
  return [...(answer ? [answer.source.id] : []), ...groups.flatMap((group) => group.hits.slice(0, count).map((hit) => hit.id))];
};
const topGroup = (query: string) => search(query).groups[0];

// Varias pruebas recorren todo el índice: solas tardan un par de segundos, pero con la máquina cargada pasan de cinco.
vi.setConfig({ testTimeout: 20_000 });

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

describe("como pregunta quien no conoce nada", () => {
  it.each([
    ["como importo un boton", "component:button"],
    ["cmo inporto un modal", "component:modal-shell"],
    ["como hago una tabla", "component:table-shell"],
    ["como implemento un modal", "component:modal-shell"],
    ["como uso el componente de subir archivos", "component:file-upload"],
    ["como implemento esto en react native", "answer:react-native"],
    ["como pongo un icono", "answer:icono-nuevo"],
    ["como hago un boton rojo", "answer:boton-rojo"],
    ["como hago un dashboard", "answer:tablero"],
    ["no se nada por donde empiezo", "answer:primer-dia"],
    ["ayuda", "answer:primer-dia"],
    ["xq no se cierra el modal", "answer:por-que-no-cierra"],
    ["porque el check me da error", "answer:check-falla"],
    ["porque no debo usar bg-blue-500", "answer:por-que-hex"],
    ["si pongo dos botones primarios que pasa", "answer:dos-primarios"],
    ["que pasa si no uso los componentes", "answer:romper-regla"],
    ["que pasa si el internet se cae", "answer:sin-conexion"],
    ["q boton uso", "answer:cual-boton"],
    ["cual tabla uso", "answer:cual-tabla"],
    ["cual input uso para dinero", "answer:cual-campo"],
    ["de que depende el tamaño del boton", "answer:cual-tamano-boton"],
    ["reglas de los botones", "answer:reglas-botones"],
    ["reglas de los mensajes de error", "answer:reglas-textos"],
    ["reglas para movil", "foundation:mobile/mas-reglas"],
    ["que es un drawer", "component:drawer-shell"],
    ["que es vaho", "answer:que-vaho"],
    ["como se llama el circulito que da vueltas", "answer:rueda"],
    ["which chart should i use", "answer:cual-grafica"],
    ["what happens if i dont use the components", "answer:romper-regla"],
  ])("«%s» responde %s", (query, id) => expect(search(query).answer?.source.id.split("/")[0]).toBe(id.startsWith("foundation") ? id.split("/")[0] : id));

  it.each<[string, (name: string) => string]>([
    ["importarla", (name) => `como importo ${name}`],
    ["usarla", (name) => `como uso ${name}`],
    ["saber qué es", (name) => `que es ${name}`],
    ["sus reglas", (name) => `reglas de ${name}`],
  ])("casi toda pieza contesta por su nombre: %s", (_, ask) => {
    // Unas pocas mandan a otra a propósito: Table a TableShell, Toggle a Switch.
    const lost = ALL_ENTRIES.filter(({ id, name }) => search(ask(name)).answer?.source.id.split("/")[0] !== `component:${id}`).map(({ name }) => name);
    expect(lost.length / ALL_ENTRIES.length, lost.join(", ")).toBeLessThan(0.03);
  });

  it("importar trae la línea que se copia", () => {
    expect(search("como importo Button").answer?.code).toMatch(/^import \{ Button \} from "@\/components\/ui\/button"/);
  });
  it("cada respuesta escrita lleva a una sección que existe", () => {
    const routes = new Set(buildDocsDocuments().filter((doc) => doc.facet !== "respuesta").map((doc) => JSON.stringify(doc.route)));
    const kept = KNOWN_ANSWERS.filter((item) => !routes.has(JSON.stringify(item.route))).map((item) => `${item.id} ${JSON.stringify(item.route)}`);
    expect(kept).toEqual([]);
  });
});

describe("lo que Vaho no tiene", () => {
  it.each([["como imprimo un recibo", "answer:no-hay-imprimir"], ["codigo qr", "answer:no-hay-qr"], ["como pongo un mapa", "answer:no-hay-mapa"], ["how do i add a video", "answer:no-hay-video"], ["como exporto a excel", "answer:exportar"]])("«%s» lo dice", (query, id) => expect(search(query).answer?.source.id).toBe(id));
  it("un mapa de calor sí existe", () => expect(search("mapa de calor").answer).toBeUndefined());
  it("si no hay nada parecido, lo dice en vez de adivinar", () => expect(search("como hago un holograma").answer?.title).toBe("No encontré una pieza para «holograma»"));
  it("ninguna de esas piezas se llama como una que ya existe", () => {
    const taken = ALL_ENTRIES.filter(({ id, name }) => MISSING_PIECES.some(({ names, except }) => names.test(id.replaceAll("-", " ")) && !except?.test(id.replaceAll("-", " ")) && name)).map(({ id }) => id);
    expect(taken).toEqual([]);
  });
});

describe("lo que se copia del código", () => {
  it.each([
    ["shadow-card", "foundation:radius/elevaciones", /--shadow-card: 0 1px/],
    ['className="p-section"', "foundation:spacing/alias", /32px/],
    ["hover:bg-primary/90", "foundation:colors/marca", /cada tema/],
    ["ease-out", "foundation:motion/curvas", /./],
    ["z-50", "foundation:motion/capas", /./],
    ["text-sm", "foundation:typography/tamanos", /./],
    ["var(--radius-md)", "token:--radius-md", /10px/],
    ["#0C57E4", "token:--color-brand", /--color-brand/],
    ["#7C3AED", "answer:hex", /No\./],
    ["bg-blue-500", "answer:hex", /No\./],
  ])("«%s» lleva a %s", (query, id, text) => {
    const { answer } = search(query);
    expect(answer?.source.id).toBe(id);
    expect(answer?.text).toMatch(text);
  });
  it.each(["border-beam", "text-area", "border-radius"])("«%s» no es una clase", (query) => expect(search(query).answer).toBeUndefined());
});

describe("en inglés", () => {
  it("cada respuesta escrita tiene su versión en inglés", () => {
    expect(KNOWN_ANSWERS.filter(({ id }) => !ENGLISH_ANSWERS[id]).map(({ id }) => id)).toEqual([]);
    const ids = new Set(KNOWN_ANSWERS.map(({ id }) => id));
    expect(Object.keys(ENGLISH_ANSWERS).filter((id) => !ids.has(id))).toEqual([]);
  });
  it("cada una se encuentra con su propia pregunta", () => {
    const lost = Object.entries(ENGLISH_ANSWERS).filter(([id, { question }]) => search(question).answer?.source.id !== `answer:${id}`).map(([id]) => id);
    expect(lost).toEqual([]);
  });
  it.each([
    ["which button should i use", "answer:cual-boton", /primary, one per screen/],
    ["how do i show an error", "answer:cual-aviso", /under the field/],
    ["what happens if i use two primary buttons", "answer:dos-primarios", /Neither leads/],
    ["how do i import a button", "component:button", /Copy the first line/],
  ])("«%s» se contesta en inglés", (query, id, text) => {
    const { answer } = search(query);
    expect(answer?.source.id).toBe(id);
    expect(answer?.text).toMatch(text);
  });
  it("con la doc en inglés, preguntar en español responde en español", () => {
    const english = createDocsSearch("en");
    expect(english.search("como hago una tabla").answer?.title).toBe("Cómo usar TableShell");
    expect(english.search("button").groups.map((group) => group.label)).toContain("Components");
  });
});

it("armado por ratos es el mismo buscador", async () => {
  const sliced = await prepareDocsSearch();
  for (const query of ["boton", "como importo una tabla", "shadow-card"]) expect(sliced.search(query).groups.map((group) => group.hits.map((hit) => hit.id))).toEqual(search(query).groups.map((group) => group.hits.map((hit) => hit.id)));
});

it.each([
  ["como hago un holograma", true],
  ["xyzxyz qwrt", true],
  ["como importo una tabla", false],
  ["boton", false],
  ["como imprimo un recibo", false],
])("«%s» sin respuesta: %s", (query, unanswered) => expect(search(query).unanswered).toBe(unanswered));

describe("lo que se escribe todos los días", () => {
  it.each([
    ["eliminar", "component:confirm-dialog"],
    ["borrar un cliente", "answer:borrar"],
    ["tres puntos", "component:row-actions-menu"],
    ["menú lateral", "component:app-sidebar"],
    ["cabecera", "component:page-header"],
    ["bottom sheet", "component:bottom-sheet"],
    ["excel", "component:import-csv-panel"],
    ["modo oscuro", "foundation:themes"],
    ["i18n", "foundation:language"],
    ["responsive", "foundation:mobile/ancho"],
    ["notch", "foundation:spacing/movil/bordes"],
    ["ancho de página", "foundation:spacing/contenedores"],
    ["atajos de teclado", "component:kbd"],
    ["Geist", "font:geist"],
    ["familia formularios", "group:forms"],
    ["150 ms", "token:--duration-fast"],
    ["#0C57E4", "token:--color-brand"],
  ])("«%s» enseña %s", (query, id) => expect(ids(query)).toContain(id));

  it("cada pieza sale por su nombre, su id y como etiqueta", () => {
    const missing = [...ALL_ENTRIES, ...MOBILE_ONLY_PIECES].flatMap(({ id, name }) => [name, id, id.replaceAll("-", " "), `<${name} />`].filter((query) => !ids(query, 5).some((found) => found.split("/")[0] === `component:${id}`)));
    expect(missing).toEqual([]);
  });
  it("el nombre exacto de una pieza no tapa a sus parientes", () => {
    expect(ids("botón")).toEqual(expect.arrayContaining(["component:button", "component:button-group", "guide:botones"]));
  });
  it("un tema amplio lista todas sus piezas", () => {
    const pieces = search("ia").groups.find((group) => group.id === "componentes")?.hits.map((hit) => hit.id) ?? [];
    expect(pieces).toEqual(expect.arrayContaining(["component:chat-composer", "component:ai-panel", "component:agent-view"]));
  });
});

describe("lo que se pega", () => {
  it.each([
    ["una frase con palabras corrientes", "Aquí no se puede, y al lado se dice por qué.", "foundation:cursors/sin-uso"],
    ["código", '<ThemaIcon name="appointment" />', "foundation:icons/uso"],
    ["un nombre del código", "useForcedAppearance", "foundation:themes/forzar"],
    ["la ruta de un archivo de la app", "apps/mobile/src/vaho/primitives/Button.tsx", "component:button/movil"],
    ["la dirección de una sección", "http://localhost:5195/docs#/foundations/motion/curvas", "foundation:motion/curvas"],
    ["la dirección de una ficha", "#/components/button", "component:button"],
  ])("%s", (_, query, id) => expect(ids(query)).toContain(id));

  it("casi cualquier frase de la doc se encuentra copiándola", () => {
    const docs = buildDocsDocuments();
    const byId = new Map(docs.map((doc) => [doc.id, doc]));
    // Una de cada ciento cincuenta: recorrerlas todas tarda minutos.
    const sample = docs.filter((doc) => !doc.id.startsWith("group:")).flatMap((doc) => doc.passages).filter((text) => text.split(/\s+/).length > 3).filter((_, index) => index % 150 === 0);
    const lost = sample.filter((text) => !ids(text, 5).some((id) => byId.get(id)?.passages.includes(text)));
    expect(lost.length / sample.length, lost.join("\n")).toBeLessThan(0.02);
  });
});

describe("adónde lleva cada resultado", () => {
  it("las reglas y los ejemplos van a la sección que su ficha tiene", () => {
    const docs = new Map(buildDocsDocuments().map((doc) => [doc.id, doc.route]));
    for (const entry of ALL_ENTRIES) {
      if (entry.id === "button") continue;
      if (entry.guidelines?.do?.length) expect(docs.get(`component:${entry.id}/haz-0`), entry.id).toMatchObject({ section: entry.visual?.rules?.length ? "mas-reglas" : "haz-y-evita" });
      if (!entry.visual?.cases) for (const example of entry.examples) expect(docs.get(`component:${entry.id}/ejemplo-${example.id}`), entry.id).not.toMatchObject({ section: "ejemplos" });
    }
  });
  it("una sección de la web se abre en la vista web, aunque la última fuera «Móvil»", () => {
    window.localStorage.setItem("vaho.docs.platform", "movil");
    openDoc({ area: "componentes", route: { kind: "component", id: "card", section: "props" } });
    expect(window.localStorage.getItem("vaho.docs.platform")).toBe("web");
    openDoc({ area: "movil", route: { kind: "component", id: "card", section: "diferencias" } });
    expect(window.localStorage.getItem("vaho.docs.platform")).toBe("movil");
  });
});

describe("escrito de cualquier manera", () => {
  it.each([["tipografai", "foundation:typography"], ["skeletno", "component:skeleton"], ["calendaroi", "component:calendar"], ["modla", "component:modal-shell"], ["Kanabn", "component:kanban"]])("«%s» se corrige", (query, id) => {
    expect(ids(query)).toContain(id);
    expect(search(query).corrected).toBeTruthy();
  });
  it("lo que no existe no devuelve nada", () => expect(search("helicóptero").groups).toEqual([]));
});

it("cada nombre corriente lleva a una pieza que existe", () => {
  const all = new Set(buildDocsDocuments().map((doc) => doc.id));
  expect(Object.keys(PIECE_NAMES).filter((id) => !all.has(`component:${id}`))).toEqual([]);
});

it("cada página con nombre corriente existe", () => {
  const all = new Set(buildDocsDocuments().map((doc) => doc.id));
  expect(Object.keys(PAGE_NAMES).filter((id) => !all.has(id))).toEqual([]);
});

it("responde en lo que se tarda en teclear", () => {
  search("calentar");
  const start = performance.now();
  for (const query of ["b", "bo", "bot", "boton", "boton en iphone"]) search(query);
  expect((performance.now() - start) / 5).toBeLessThan(120);
});
