import { iconRegistry } from "@/icons";
import { SOURCE_LOCALE, resolveLocalized, type Localized, type LocaleId } from "@/i18n";
import type { TextDoc } from "@/lib/search/textSearch";
import tokensCss from "@/styles/tokens.css?raw";
import { FONT_OPTIONS } from "@/themes/fonts";
import { THEME_PRESETS } from "@/themes/presets";
import { FOUNDATION_PAGES } from "../foundationPages";
import { GUIDE_PAGES, GUIDE_SECTIONS } from "../guidePages";
import { FOUNDATION_NOTES, FULLY_MOBILE_PAGES, GUIDE_NOTES, MOBILE_SECTION_ID, type PageMobileNotes } from "../mobileNotes";
import { GESTURES } from "../pages/gestures/gesturesData";
import { VOICES } from "../pages/voice/voiceData";
import { piecesOfGroup } from "../componentFilter";
import { ALL_ENTRIES, DOC_GROUPS, entriesByGroup, findGroup } from "../registry";
import type { DocsRoute } from "../router";
import { KNOWN_ANSWERS } from "./answers";
import { ENGLISH_ANSWERS } from "./englishAnswers";
import { PAGE_KEYWORDS, type Facet } from "./concepts";
import { APP_ONLY_LABEL, MOBILE_ONLY_PIECES, asEntry } from "../mobileOnly";
import { RETIRED } from "../changes/changes";
import { componentDocs } from "./componentDocuments";
import pageSections from "./pageSections.json";

/** De qué grupo de resultados es; también son las pestañas del buscador. */
export type SearchArea = "respuestas" | "componentes" | "movil" | "fundamentos" | "guias" | "referencia";

export interface DocsDoc extends TextDoc {
  area: SearchArea;
  facet: Facet;
  /** De lo general a lo concreto, sin el título: «Botón › Tamaños». */
  path: readonly string[];
  /** Página a la que pertenece: de una misma no salen más de unos pocos resultados. */
  page: string;
  route: DocsRoute;
  /** Las frases entre las que se elige la que se enseña. */
  passages: readonly string[];
  mobile?: boolean;
  /** «Para eso, X»: la pieza que recomienda, distinta de la ficha donde está escrito. */
  recommends?: string;
  /** Lo que se copia desde la respuesta. */
  code?: string;
}

interface PageInfo {
  id: string;
  label: Localized;
  description: Localized;
}
type PageKind = "foundation" | "guide";
type Section = (typeof pageSections)[number]["sections"][number];

/** Títulos que se repiten en casi todas las páginas: solos no dicen de qué hablan. */
const CODE_SECTION = /codigo|importar|uso$|tokens|props|clases/;

function pageDocs(kind: PageKind, page: PageInfo, parent: string, area: SearchArea, tr: (value: Localized) => string): DocsDoc[] {
  const label = tr(page.label);
  const isMobile = FULLY_MOBILE_PAGES.includes(page.id);
  const base = { area: isMobile ? ("movil" as const) : area, page: `${kind}:${page.id}`, mobile: isMobile };
  const sections: readonly Section[] = pageSections.find((item) => item.kind === kind && item.id === page.id)?.sections ?? [];
  const description = tr(page.description);
  return [
    { ...base, id: `${kind}:${page.id}`, facet: "pagina", title: label, keywords: `${page.id} ${PAGE_KEYWORDS[page.id] ?? ""}`, body: description, path: [parent], route: { kind, id: page.id }, passages: [description], weight: 1.35 },
    ...sections.map((section): DocsDoc => ({
      ...base,
      id: `${kind}:${page.id}/${section.id}`,
      facet: CODE_SECTION.test(section.id) ? "ejemplo" : /haz-y-evita|reglas/.test(section.id) ? "regla" : "seccion",
      title: section.title,
      context: label,
      keywords: section.id.replaceAll("-", " "),
      body: `${section.lead} ${section.text.join(" ")}`,
      verbatim: section.verbatim,
      path: [parent, label],
      route: { kind, id: page.id, section: section.id },
      passages: section.lead ? [section.lead, ...section.text] : section.text,
    })),
  ];
}

function noteDocs(kind: PageKind, page: PageInfo, notes: PageMobileNotes, tr: (value: Localized) => string): DocsDoc[] {
  const label = tr(page.label);
  const base = { area: "movil" as const, page: `${kind}:${page.id}:movil`, mobile: true, context: `${label} móvil`, route: { kind, id: page.id, section: MOBILE_SECTION_ID } };
  return [
    { ...base, id: `${kind}:${page.id}/movil`, facet: "seccion", title: `${label} en móvil`, body: notes.lead, path: [label], passages: [notes.lead], weight: 1.1 },
    ...notes.items.map((note): DocsDoc => ({ ...base, id: `${kind}:${page.id}/movil/${note.id}`, facet: "seccion", title: note.title, body: `${note.app} ${note.web}`, path: [label, "En móvil"], passages: [note.app] })),
  ];
}

const gestureDocs = (): DocsDoc[] =>
  GESTURES.map((gesture): DocsDoc => {
    const facts = gesture.facts.map((fact) => `${fact.label}: ${fact.value}.`).join(" ");
    return {
      id: `gesture:${gesture.id}`,
      area: "movil",
      facet: "toque",
      title: gesture.name,
      context: "Gestos",
      keywords: "gesto móvil",
      body: `${gesture.finger} ${gesture.result} ${facts} ${gesture.alternative} ${gesture.web}`,
      path: ["Gestos"],
      page: "foundation:gestures",
      route: { kind: "foundation", id: "gestures", section: "todos" },
      passages: [`${gesture.finger} ${gesture.result}`, facts, `Sin el gesto: ${gesture.alternative}`, `En la web: ${gesture.web}`],
      mobile: true,
      weight: 1.2,
    };
  });

/** Las respuestas escritas, en ese idioma. */
export const answerDocs = (locale: LocaleId): DocsDoc[] =>
  KNOWN_ANSWERS.map((item) => {
    const { question, answer, also } = locale === "en" ? { also: "", ...(ENGLISH_ANSWERS[item.id] ?? item) } : item;
    return { id: `answer:${item.id}`, area: "respuestas", facet: "respuesta", title: question, keywords: locale === "en" ? `${also} ${item.also}` : also, body: answer, path: [], page: `answer:${item.id}`, route: item.route, passages: [answer], mobile: item.mobile, code: item.code };
  });

/** A qué fundamento pertenece un token, por cómo empieza su nombre. */
const TOKEN_PAGES: readonly [RegExp, string][] = [
  [/^--(radius|shadow)/, "radius"],
  [/^--(space|container|content|width)/, "spacing"],
  [/^--(duration|ease|z|motion)/, "motion"],
  [/^--(font|text|leading|tracking)/, "typography"],
];

function tokenDocs(): DocsDoc[] {
  const values = new Map([...tokensCss.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map(([, name, value]) => [name, value.replace(/\s+/g, " ")]));
  return [...values].map(([name, value]) => {
    const page = TOKEN_PAGES.find(([pattern]) => pattern.test(name))?.[1] ?? "colors";
    return { id: `token:${name}`, area: "referencia", facet: "token", title: name, keywords: "token variable css", body: value, path: ["Token"], page: `token:${page}`, route: { kind: "foundation", id: page }, passages: [value], weight: 0.6 };
  });
}

const iconDocs = (): DocsDoc[] =>
  Object.keys(iconRegistry).map((name) => ({ id: `icon:${name}`, area: "referencia", facet: "icono", title: name, keywords: "icono", path: ["Icono"], page: "icons", route: { kind: "foundation", id: "icons", section: "galeria" }, passages: [`<ThemaIcon name="${name}" />`], weight: 0.45 }));

const themeDocs = (): DocsDoc[] =>
  THEME_PRESETS.map((preset) => ({ id: `theme:${preset.id}`, area: "referencia", facet: "palabra", title: preset.name, context: "Tema", body: preset.description, path: ["Tema"], page: "themes", route: { kind: "foundation", id: "themes", section: "estudio" }, passages: [preset.description], weight: 0.7 }));

function wordDocs(): DocsDoc[] {
  const base = { area: "referencia" as const, facet: "palabra" as const, page: "voice-words", route: { kind: "foundation", id: "voice", section: "vocabulario-todo" } as DocsRoute, weight: 0.7 };
  const { glossary, verbs } = VOICES.es;
  return [
    ...glossary.map((item): DocsDoc => ({ ...base, id: `word:${item.id}`, title: item.term, keywords: (item.avoid ?? []).join(" "), body: `${item.means} ${item.use} ${item.notThis ?? ""}`, path: ["Glosario"], passages: [`${item.means} ${item.use}`] })),
    ...verbs.map((item): DocsDoc => ({ ...base, id: `verb:${item.id}`, title: item.use, context: "Verbo de botón", body: `${item.action}. ${item.when}`, path: ["Verbo de botón"], passages: [`${item.action}: «${item.use}». ${item.when}`] })),
  ];
}

const fontDocs = (): DocsDoc[] =>
  FONT_OPTIONS.map((font) => ({ id: `font:${font.id}`, area: "referencia", facet: "palabra", title: font.name, context: "Letra", body: font.description, verbatim: font.family, path: ["Letra"], page: "fonts", route: { kind: "foundation", id: "typography", section: "parejas" }, passages: [font.description], weight: 0.7 }));

/** Lo que ya no existe se busca por su nombre viejo: la página dice qué usar. */
const retiredDocs = (): DocsDoc[] =>
  RETIRED.map((item, index) => ({ id: `retired:${index}`, area: "referencia", facet: "cambio", title: item.title.replaceAll("`", ""), keywords: "retirado breaking cambio", body: `${item.body} ${item.action}`, path: ["Cambios", item.date], page: `retired:${index}`, route: { kind: "guide", id: "cambios" }, passages: [`${item.body} ${item.action}`], weight: 0.8 }));

/** Las familias del menú: se abren en su primera ficha. */
const familyDocs = (tr: (value: Localized) => string): DocsDoc[] =>
  DOC_GROUPS.filter((group) => entriesByGroup(group.id).length > 0).map((group): DocsDoc => {
    const names = piecesOfGroup(group.id).map((entry) => entry.name).join(", ");
    return { id: `group:${group.id}`, area: "componentes", facet: "pagina", title: tr(group.label), keywords: `familia ${group.id}`, body: tr(group.description), path: ["Familia"], page: `group:${group.id}`, route: { kind: "group", id: group.id }, passages: [`${tr(group.description)} ${names}.`], weight: 0.9 };
  });

/** La familia de una pieza que solo tiene la app, dicho también que la web no la tiene. */
const familyOfAppOnly = (group: string): Localized => {
  const label = (locale: LocaleId) => `${resolveLocalized(findGroup(group)?.label ?? group, locale)} · ${resolveLocalized(APP_ONLY_LABEL, locale)}`;
  return { es: label("es"), en: label("en") };
};

/** El ejemplo completo de las piezas que solo tiene la app. */
const mobileOnlyExamples = (): DocsDoc[] =>
  MOBILE_ONLY_PIECES.map((piece) => ({ id: `component:${piece.id}/ejemplo`, area: "movil", facet: "ejemplo", title: `Ejemplo de ${piece.name}`, context: piece.name, verbatim: piece.example, path: [piece.name, "Ejemplo"], page: `component:${piece.id}`, route: { kind: "component", id: piece.id, section: "ejemplos" }, passages: ["Completo, para copiar y partir de ahí."], mobile: true, weight: 0.8 }));

/** Todo lo que se puede encontrar en la doc, hasta el último párrafo de cada sección. */
export function buildDocsDocuments(locale: LocaleId = SOURCE_LOCALE): DocsDoc[] {
  const tr = (value: Localized): string => resolveLocalized(value, locale);
  const foundations = tr({ es: "Fundamentos", en: "Foundations" });
  const guideParent = (section: string) => tr(GUIDE_SECTIONS.find((item) => item.id === section)?.label ?? "Guías");
  return [
    ...answerDocs(locale),
    ...FOUNDATION_PAGES.flatMap((page) => [...pageDocs("foundation", page, foundations, "fundamentos", tr), ...(FOUNDATION_NOTES[page.id] ? noteDocs("foundation", page, FOUNDATION_NOTES[page.id], tr) : [])]),
    ...GUIDE_PAGES.flatMap((page) => [...pageDocs("guide", page, guideParent(page.section), "guias", tr), ...(GUIDE_NOTES[page.id] ? noteDocs("guide", page, GUIDE_NOTES[page.id], tr) : [])]),
    ...gestureDocs(),
    ...ALL_ENTRIES.flatMap((entry) => componentDocs(entry, tr)),
    ...MOBILE_ONLY_PIECES.flatMap((piece) => componentDocs(asEntry(piece), tr, familyOfAppOnly(piece.group))),
    ...mobileOnlyExamples(),
    ...familyDocs(tr),
    ...tokenDocs(),
    ...iconDocs(),
    ...themeDocs(),
    ...fontDocs(),
    ...retiredDocs(),
    ...wordDocs(),
  ];
}
