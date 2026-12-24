import type { SearchAnswer, SearchHit, SearchHitGroup, SearchOutcome } from "@/components/search";
import { SOURCE_LOCALE, type LocaleId } from "@/i18n";
import { normalizeSearch } from "@/lib/search/personSearch";
import { MIN_RELATIVE, bestPassage, createTextIndex, type TextHit } from "@/lib/search/textSearch";
import { stem, wordsOf } from "@/lib/search/textStem";
import { ALL_ENTRIES, findEntry } from "../registry";
import { setDocsPlatform } from "../mobile/platformPreference";
import { goToDocSection } from "../pages/dos/docSection";
import { routeToHash, type DocsRoute } from "../router";
import { isRouteInShowcase } from "../showcase";
import { PAGE_NAMES, PIECE_NAMES, SYNONYMS, understand, type Understanding } from "./concepts";
import { buildDocsDocuments, type DocsDoc, type SearchArea } from "./documents";

/**
 * El buscador de la doc: entiende qué se pregunta (una medida, cuándo usar algo, la diferencia entre
 * dos piezas, cómo es en el teléfono), lo busca hasta el último párrafo de cada sección y, si es una
 * pregunta, pone la respuesta delante.
 */
const AREA_LABEL: Readonly<Record<SearchArea, string>> = {
  respuestas: "Preguntas",
  componentes: "Componentes",
  movil: "Móvil",
  fundamentos: "Fundamentos",
  guias: "Guías",
  referencia: "Iconos y tokens",
};
const AREAS = Object.keys(AREA_LABEL) as SearchArea[];
/** De una misma página, solo lo mejor: si no, una ficha llena la lista. */
const MAX_PER_PAGE = 3;
const MAX_PER_AREA = 60;
/** Una pieza o una página que habla de lo buscado sale aunque otra lo nombre más: buscar «ia» las lista todas. */
const WHOLE_MIN_RELATIVE = 0.04;
const CANDIDATES = 400;
const MOBILE_BOOST = 2.6;
const NOT_MOBILE = 0.75;
/** Si se pregunta algo concreto (una medida, un estado), la presentación de la pieza no es la respuesta. */
const GENERAL_PENALTY = 0.45;
/** Una pregunta entera prefiere una respuesta escrita para ella. */
const KNOWN_ANSWER_BOOST = 1.7;
/** «Un botón en iPhone» habla de Button, no de ButtonGroup, aunque los dos digan «botón». */
const MENTIONED_PIECE_BOOST = 2.5;
const SNIPPET_MAX = 180;
/** Cuánto de la pregunta tiene que estar en una respuesta directa. */
const MIN_ANSWER_COVERAGE = 0.6;

/** Una dirección de la doc pegada en el buscador, entera o solo desde la almohadilla. */
const DOC_LINK = /#\/(?:foundations|guides|components|group)\/[\w-]+(?:\/[\w%-]+)?/;

const PAGE_BY_NAME = new Map(Object.entries(PAGE_NAMES).flatMap(([id, names]) => names.map((name) => [name, id] as const)));
const PIECE_BY_NAME = new Map(Object.entries(PIECE_NAMES).flatMap(([id, names]) => names.map((name) => [name, `component:${id}`] as const)));

const toStems = (text: string): string => ` ${wordsOf(text).map(stem).join(" ")} `;
/** Las piezas por su nombre corriente o el del código, de la raíz a su id. */
const MENTIONS = [...ALL_ENTRIES.map((entry) => [entry.id, entry.id.replaceAll("-", " ")] as const), ...Object.entries(PIECE_NAMES).flatMap(([id, names]) => names.map((name) => [id, name] as const))].map(([id, name]) => ({ id, stems: toStems(name) }));

/** Las piezas que se nombran dentro de una frase. */
function mentionedPieces(query: string): ReadonlySet<string> {
  const text = toStems(query);
  return new Set(MENTIONS.filter(({ stems }) => text.includes(stems)).map(({ id }) => id));
}

export interface DocsSearch {
  search: (query: string) => SearchOutcome;
  find: (id: string) => SearchHit | undefined;
}

/** Abre un resultado: la página, la sección y, si es de móvil, la ficha en «Móvil». */
export function openDoc(doc: Pick<DocsDoc, "route" | "area">): void {
  // Una sección puede estar solo en una de las dos vistas: se abre en la suya, no en la última que se miró.
  if (doc.route.kind === "component" && doc.area === "movil") setDocsPlatform("movil");
  else if (doc.route.kind === "component" && doc.route.section) setDocsPlatform("web");
  const hash = routeToHash(doc.route);
  // Con la misma dirección no hay cambio de hash: se pide la sección a la página abierta.
  if (window.location.hash === hash && "section" in doc.route && doc.route.section) goToDocSection(doc.route.section);
  else window.location.hash = hash;
}

const clean = (text: string): string => text.replace(/`/g, "").trim();
const shorten = (text: string): string => (text.length > SNIPPET_MAX ? `${text.slice(0, SNIPPET_MAX).replace(/\s+\S*$/, "")}…` : text);

function toHit(doc: DocsDoc, snippet: string | undefined): SearchHit {
  return { id: doc.id, title: doc.title, path: doc.path, snippet: snippet ? shorten(clean(snippet)) : undefined, onSelect: () => openDoc(doc) };
}

export function createDocsSearch(locale: LocaleId = SOURCE_LOCALE, showcase = false): DocsSearch {
  const isOpenable = (route: DocsRoute) => !showcase || isRouteInShowcase(route);
  const docs = buildDocsDocuments(locale).filter((doc) => isOpenable(doc.route));
  const byId = new Map(docs.map((doc) => [doc.id, doc]));
  const index = createTextIndex(docs, SYNONYMS);

  const rank = (query: string, meaning: Understanding) => {
    const name = wordsOf(query).join(" ");
    const named = PIECE_BY_NAME.get(name) ?? PAGE_BY_NAME.get(name);
    const mentioned = mentionedPieces(query);
    const isMentioned = (doc: DocsDoc) => doc.route.kind === "component" && mentioned.has(doc.route.id);
    const general = Object.keys(meaning.facets).length > 0 ? GENERAL_PENALTY : 1;
    const facets: Understanding["facets"] = { ...(meaning.isQuestion ? { respuesta: KNOWN_ANSWER_BOOST } : {}), que: general, pagina: general, ...meaning.facets };
    return index.search({
      text: query,
      optional: meaning.optional,
      limit: CANDIDATES,
      pin: (doc) => doc.id === named,
      minRelative: (doc) => (doc.facet === "icono" && doc.title.toLowerCase() === name ? 0 : doc.facet === "que" || (doc.facet === "pagina" && general === 1) ? WHOLE_MIN_RELATIVE : MIN_RELATIVE),
      boost: (doc) => (isMentioned(doc) ? MENTIONED_PIECE_BOOST : 1) * (facets[doc.facet] ?? 1) * (meaning.isMobile ? (doc.mobile ? MOBILE_BOOST : NOT_MOBILE) : 1),
    });
  };

  /** La ficha a la que se refiere una palabra: «modal» es ModalShell. */
  const pieceFor = (text: string): DocsDoc | undefined =>
    byId.get(PIECE_BY_NAME.get(normalizeSearch(text)) ?? "") ??
    index.search({ text, limit: 1, boost: (doc) => (doc.facet === "que" && doc.area === "componentes" ? 1 : 0) }).hits.find((hit) => hit.score > 0)?.doc;

  /** Lo que abre una dirección pegada: esa sección y la página donde está. */
  const openedBy = (link: string): SearchOutcome => {
    const pageLink = link.split("/").slice(0, 3).join("/");
    const exact = docs.filter((doc) => routeToHash(doc.route) === link);
    const whole = docs.filter((doc) => routeToHash(doc.route) === pageLink);
    const found = [...new Set([...exact.slice(0, MAX_PER_PAGE), ...whole.slice(0, 1)])];
    return { groups: toGroups(found.map((doc, index) => ({ doc, score: found.length - index, coverage: 1 })), (doc) => doc.passages[0]) };
  };

  const search = (query: string): SearchOutcome => {
    const link = DOC_LINK.exec(query)?.[0];
    if (link) return openedBy(link);
    const meaning = understand(query);
    const { hits, corrected, terms, quote } = rank(query, meaning);
    const snippetOf = (doc: DocsDoc) => quote(doc.passages) ?? quote(doc.verbatim?.split(/\n| · /) ?? []) ?? bestPassage(doc.passages, terms);
    const kept = capPerPage(hits);
    const compared = meaning.compare && compareAnswer(pieceFor(meaning.compare[0]), pieceFor(meaning.compare[1]));
    const answer = compared ?? (meaning.isQuestion || Object.keys(meaning.facets).length > 0 ? directAnswer(kept, snippetOf) : undefined);
    // Lo que ya está en la tarjeta de respuesta no se repite en la lista.
    const listed = answer ? kept.filter((hit) => hit.doc.id !== answer.source.id) : kept;
    return { answer, corrected, groups: toGroups(listed, snippetOf) };
  };

  return {
    search,
    find: (id) => {
      const doc = byId.get(id);
      return doc && toHit(doc, doc.passages[0]);
    },
  };
}

function capPerPage(hits: readonly TextHit<DocsDoc>[]): TextHit<DocsDoc>[] {
  const counts = new Map<string, number>();
  return hits.filter(({ doc }) => {
    const count = (counts.get(doc.page) ?? 0) + 1;
    counts.set(doc.page, count);
    return count <= MAX_PER_PAGE;
  });
}

/** Los grupos van en el orden de su mejor resultado: si se pregunta por móvil, Móvil sale primero. */
function toGroups(hits: readonly TextHit<DocsDoc>[], snippetOf: (doc: DocsDoc) => string | undefined): SearchHitGroup[] {
  return AREAS.map((area) => ({ area, items: hits.filter((hit) => hit.doc.area === area).slice(0, MAX_PER_AREA) }))
    .filter(({ items }) => items.length > 0)
    .sort((a, b) => b.items[0].score - a.items[0].score)
    .map(({ area, items }) => ({ id: area, label: AREA_LABEL[area], hits: items.map(({ doc }) => toHit(doc, snippetOf(doc))) }));
}

function directAnswer(hits: readonly TextHit<DocsDoc>[], snippetOf: (doc: DocsDoc) => string | undefined): SearchAnswer | undefined {
  // Si le falta la mitad de la pregunta, contesta otra cosa: mejor solo la lista.
  if ((hits[0]?.coverage ?? 0) < MIN_ANSWER_COVERAGE) return undefined;
  const top = hits[0]?.doc;
  const text = top && snippetOf(top);
  if (!top || !text) return undefined;
  // «Medidas» o «Tamaños» solos no dicen de qué: el título lleva la pieza delante.
  const title = top.area === "respuestas" || top.path.length < 2 ? top.title : `${top.path[top.path.length - 2]} · ${top.title}`;
  return { title, text: clean(text), source: toHit(top, undefined) };
}

/** «Modal o cajón»: lo que dice cada ficha y, si una nombra a la otra, para qué caso. */
function compareAnswer(a: DocsDoc | undefined, b: DocsDoc | undefined): SearchAnswer | undefined {
  if (!a || !b || a.id === b.id) return undefined;
  const idOf = (doc: DocsDoc) => (doc.route.kind === "component" ? doc.route.id : "");
  const instead = findEntry(idOf(a))?.choose?.instead.find((item) => item.use === idOf(b));
  const lines = [`${a.title}: ${a.passages[0]}`, `${b.title}: ${b.passages[0]}`, instead && `Elige ${b.title} para esto: ${instead.need.replace(/\.$/, "")}.`];
  return { title: `${a.title} o ${b.title}`, text: clean(lines.filter(Boolean).join("\n")), source: toHit({ ...a, route: { kind: "component", id: idOf(a), section: "cuando" } }, undefined) };
}
