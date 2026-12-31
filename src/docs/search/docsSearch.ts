import type { SearchAnswer, SearchHit, SearchHitGroup, SearchOutcome } from "@/components/search";
import { SOURCE_LOCALE, resolveLocalized, type Localized, type LocaleId } from "@/i18n";
import { normalizeSearch } from "@/lib/search/personSearch";
import { MIN_RELATIVE, bestPassage, createTextIndex, createTextIndexInSlices, type TextHit, type TextIndex } from "@/lib/search/textSearch";
import { stem, wordsOf } from "@/lib/search/textStem";
import { ALL_ENTRIES, findEntry } from "../registry";
import { MOBILE_ONLY_PIECES, asEntry } from "../mobileOnly";
import { setDocsPlatform } from "../mobile/platformPreference";
import { goToDocSection } from "../pages/dos/docSection";
import { routeToHash, type DocsRoute } from "../router";
import { isRouteInShowcase } from "../showcase";
import { PAGE_NAMES, PIECE_NAMES, SYNONYMS, understand, type Understanding } from "./concepts";
import { askOf, pageOf, spellOut, topicOf, type Ask } from "./asks";
import { pieceAnswer } from "./pieceAnswers";
import { codeQueryOf, type CodeQuery } from "./codeWords";
import { isEnglish } from "./englishAnswers";
import { missingIn } from "./missing";
import { answerDocs, buildDocsDocuments, type DocsDoc, type SearchArea } from "./documents";

export { breathe } from "@/lib/search/textSearch";

/**
 * El buscador de la doc: entiende qué se pregunta (una medida, cuándo usar algo, la diferencia entre
 * dos piezas, cómo es en el teléfono), lo busca hasta el último párrafo de cada sección y, si es una
 * pregunta, pone la respuesta delante.
 */
const AREA_LABEL: Readonly<Record<SearchArea, Localized>> = {
  respuestas: { es: "Preguntas", en: "Questions" },
  componentes: { es: "Componentes", en: "Components" },
  movil: { es: "Móvil", en: "Mobile" },
  fundamentos: { es: "Fundamentos", en: "Foundations" },
  guias: { es: "Guías", en: "Guides" },
  referencia: { es: "Iconos y tokens", en: "Icons and tokens" },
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
/** Cuánto de lo preguntado tiene que estar en una respuesta escrita para darla. */
const MIN_KNOWN_COVERAGE = 0.7;
/** «Reglas de…» prefiere la que da las reglas; «cuál…», la que compara. */
const SAME_KIND_BOOST = 2;
const OTHER_KIND_PENALTY = 0.3;
/** De una página, cuántas reglas caben en la respuesta. */
const MAX_PAGE_RULES = 6;
const SNIPPET_MAX = 180;
/** Cuánto de la pregunta tiene que estar en una respuesta directa. */
const MIN_ANSWER_COVERAGE = 0.6;

/** Una dirección de la doc pegada en el buscador, entera o solo desde la almohadilla. */
const DOC_LINK = /#\/(?:foundations|guides|components|group)\/[\w-]+(?:\/[\w%-]+)?/;

const PAGE_BY_NAME = new Map(Object.entries(PAGE_NAMES).flatMap(([id, names]) => names.map((name) => [name, id] as const)));
const PIECE_BY_NAME = new Map(Object.entries(PIECE_NAMES).flatMap(([id, names]) => names.map((name) => [name, `component:${id}`] as const)));

/** Las piezas que solo tiene la app también responden. */
const MOBILE_ONLY_ENTRIES = new Map(MOBILE_ONLY_PIECES.map((piece) => [piece.id, asEntry(piece)]));

const toStems = (text: string): string => ` ${wordsOf(text).map(stem).join(" ")} `;
/** Las piezas por su nombre corriente o el del código, de la raíz a su id. */
const MENTIONS = [...[...ALL_ENTRIES, ...MOBILE_ONLY_ENTRIES.values()].map((entry) => [entry.id, entry.id.replaceAll("-", " ")] as const), ...Object.entries(PIECE_NAMES).flatMap(([id, names]) => names.map((name) => [id, name] as const))].map(([id, name]) => ({ id, stems: toStems(name) }));

/** Las piezas que se nombran dentro de una frase. */
function mentionedPieces(query: string): ReadonlySet<string> {
  const text = toStems(query);
  return new Set(MENTIONS.filter(({ stems }) => text.includes(stems)).map(({ id }) => id));
}

const pieceStems = MENTIONS.map(({ id, stems }) => ({ id, words: stems.trim().split(" ") }));
const recommended = new Map(Object.entries(PIECE_NAMES).flatMap(([id, names]) => names.map((name) => [topicOf(name).join(" "), id] as const)));

/** Los nombres del código, juntos y en minúsculas: «drawershell», «drawer-shell». */
const joined = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const CODE_NAMES = new Map([...ALL_ENTRIES, ...MOBILE_ONLY_ENTRIES.values()].filter((entry) => entry.id.includes("-")).flatMap((entry) => [entry.id, entry.name].map((name) => [joined(name), entry.id] as const)));

/** Lo corregido, sin tocar las palabras de la pregunta: «how» no es «show». */
function withFixes(query: string, corrected: string): string {
  const before = query.split(/\s+/).filter(Boolean);
  const after = corrected.split(/\s+/).filter(Boolean);
  return before.length === after.length ? before.map((word, index) => (topicOf(word).length ? after[index] : word)).join(" ") : corrected;
}

/** «Cómo uso Text»: con mayúscula en medio de la frase es la pieza, no la palabra. */
const findEntryByName = (word: string): string | undefined => ALL_ENTRIES.find((entry) => entry.name === word.replace(/[?!.,]+$/, ""))?.id;

/** La pieza que se nombra como en el código: no hay duda de cuál es. */
const codeNameIn = (query: string): string | undefined =>
  query.split(/\s+/).map((word, index) => CODE_NAMES.get(joined(word)) ?? (index > 0 ? findEntryByName(word) : undefined)).find(Boolean);

/** La pieza de la que trata la pregunta. `isExact`: el tema es su nombre y nada más. */
function pieceOf(query: string, topic: readonly string[]): { id: string; isExact: boolean } | undefined {
  const written = codeNameIn(query);
  if (written) return { id: written, isExact: true };
  if (topic.length === 0) return undefined;
  const whole = recommended.get(topic.join(" "));
  if (whole) return { id: whole, isExact: true };
  const named = pieceStems.filter(({ words }) => words.every((word) => topic.includes(word))).sort((a, b) => b.words.length - a.words.length);
  // El nombre corriente apunta a la pieza que recomienda el sistema: «modal» es ModalShell y no Dialog.
  const best = named.find(({ words }) => recommended.has(words.join(" "))) ?? named[0];
  if (!best) return undefined;
  const id = named[0].words.length > best.words.length ? named[0].id : (recommended.get(best.words.join(" ")) ?? best.id);
  return { id, isExact: new Set(topic).size === new Set(best.words).size };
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

const openable = (docs: readonly DocsDoc[], showcase: boolean) => docs.filter((doc) => !showcase || isRouteInShowcase(doc.route));

/** De una vez: para las pruebas. */
export function createDocsSearch(locale: LocaleId = SOURCE_LOCALE, showcase = false): DocsSearch {
  const docs = openable(buildDocsDocuments(locale), showcase);
  return searchOver(docs, createTextIndex(docs, SYNONYMS), locale, showcase);
}

/** Por ratos, sin congelar la pantalla mientras se abre la búsqueda. */
export async function prepareDocsSearch(locale: LocaleId = SOURCE_LOCALE, showcase = false, pause?: () => Promise<void>): Promise<DocsSearch> {
  const docs = openable(buildDocsDocuments(locale), showcase);
  return searchOver(docs, await createTextIndexInSlices(docs, SYNONYMS, pause), locale, showcase);
}

/** Las respuestas escritas de un idioma. Se comparan con la pregunta y no con lo que contestan: nombrar un botón no es hablar de botones. */
function answersIn(locale: LocaleId, showcase: boolean) {
  const docs = openable(answerDocs(locale), showcase);
  return { byId: new Map(docs.map((doc) => [doc.id, doc])), byQuestion: new Map(docs.map((doc) => [wordsOf(doc.title).join(" "), doc.id.replace("answer:", "")])), index: createTextIndex(docs.map((doc) => ({ ...doc, body: undefined })), SYNONYMS) };
}

const SPANISH_ASK = /\b(como|cómo|que|qué|cual|cuál|donde|dónde|por ?qu[eé]|puedo|reglas)\b/i;

function searchOver(docs: readonly DocsDoc[], index: TextIndex<DocsDoc>, locale: LocaleId, showcase: boolean): DocsSearch {
  const byId = new Map(docs.map((doc) => [doc.id, doc]));
  const answers = { es: answersIn("es", showcase), en: answersIn("en", showcase) };
  /** Se contesta en el idioma en que se pregunta; si no se nota, en el de la doc. */
  const languageOf = (query: string): "es" | "en" => (isEnglish(query) ? "en" : SPANISH_ASK.test(query) ? "es" : locale === "en" ? "en" : "es");
  const asAnswer = (id: string, lang: "es" | "en"): SearchAnswer | undefined => {
    const doc = answers[lang].byId.get(`answer:${id}`);
    return doc && { title: doc.title, text: clean(doc.passages[0]), code: doc.code, source: toHit(doc, undefined) };
  };

  /** La respuesta escrita para esa pregunta, si la hay. */
  const knownAnswer = (text: string, lang: "es" | "en", kind?: Ask["kind"], question = text): SearchAnswer | undefined => {
    const asksWhy = /\b(por ?qu[eé]|why)/i.test(question);
    const boost = ({ id }: DocsDoc) => {
      const own = id.startsWith("answer:reglas") ? "reglas" : id.startsWith("answer:cual") ? "cual" : undefined;
      if (id.startsWith("answer:por-que") && !asksWhy) return OTHER_KIND_PENALTY;
      if (own === "reglas" && kind !== "reglas") return OTHER_KIND_PENALTY;
      return own && own === kind ? SAME_KIND_BOOST : 1;
    };
    // En el idioma de la pregunta primero; en el otro, por las palabras que comparten.
    for (const side of lang === "en" ? (["en", "es"] as const) : (["es"] as const)) {
      const top = answers[side].index.search({ text, limit: 1, boost, exact: true }).hits[0];
      if (top && top.coverage >= MIN_KNOWN_COVERAGE) return asAnswer(top.doc.id.replace("answer:", ""), lang);
    }
    return undefined;
  };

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
    return { groups: toGroups(found.map((doc, index) => ({ doc, score: found.length - index, coverage: 1 })), (doc) => doc.passages[0], locale) };
  };

  /** Lo que dice la ficha de la pieza para esa manera de preguntar. */
  const fromPiece = (id: string, ask: Ask, isMobile: boolean, lang: "es" | "en"): SearchAnswer | undefined => {
    const entry = findEntry(id) ?? MOBILE_ONLY_ENTRIES.get(id);
    const doc = byId.get(`component:${id}`);
    const found = entry && doc && pieceAnswer(entry, ask.kind, isMobile, lang);
    if (!found) return undefined;
    const route: DocsRoute = found.section ? { kind: "component", id, section: found.section } : doc.route;
    return { title: found.title, text: clean(found.text), code: found.code, source: toHit({ ...doc, route, path: [entry.name] }, undefined) };
  };

  /** Las reglas de una página entera: «reglas de espaciado». */
  const pageRules = (page: string, lang: "es" | "en"): SearchAnswer | undefined => {
    const rules = byId.get(`${page}/mas-reglas`);
    if (!rules) return undefined;
    const isBad = (text: string) => /^No /.test(text);
    const list = rules.passages.slice(1);
    const good = list.filter((text) => !isBad(text)).slice(0, MAX_PAGE_RULES / 2);
    const bad = list.filter(isBad).slice(0, MAX_PAGE_RULES / 2);
    return { title: `${lang === "en" ? "Rules for" : "Reglas de"} ${byId.get(page)?.title ?? rules.title}`, text: clean([...good.map((text) => `✓ ${text}`), ...bad.map((text) => `✕ ${text}`)].join("\n")), source: toHit(rules, undefined) };
  };

  /** Mejor decir que no hay que mandar a lo que más se parezca. */
  const nothingFor = (words: string, lang: "es" | "en"): SearchAnswer | undefined => {
    const next = asAnswer("no-existe", lang);
    return next && { ...next, isFallback: true, title: lang === "en" ? `I couldn't find a piece for «${words}»` : `No encontré una pieza para «${words}»` };
  };

  /** Una clase, un token o un color pegados del código: qué valen y en qué página se explican. */
  const codeAnswer = (code: CodeQuery, lang: "es" | "en"): SearchAnswer | undefined => {
    const byTheme = (side: "es" | "en") => (side === "en" ? "Its value comes from each theme, and changes in dark mode." : "Su valor lo pone cada tema y cambia en modo oscuro.");
    const answerFor = (title: string, token: DocsDoc | undefined, section: DocsDoc | undefined): SearchAnswer | undefined => {
      const target = section ?? token;
      if (!target) return undefined;
      const value = token && (token.title === title ? token.passages[0] : `${token.title}: ${token.passages[0]}`);
      return { title, text: clean([value, section?.passages[0]].filter(Boolean).join("\n")), source: toHit(target, undefined) };
    };
    if (code.kind === "token") {
      const token = byId.get(`token:${code.name}`);
      if (token) return answerFor(code.name, token, undefined);
      const place = code.themed && docs.find((doc) => doc.facet !== "respuesta" && routeToHash(doc.route) === routeToHash(code.themed as DocsRoute));
      return place && { title: code.name, text: byTheme(lang), source: toHit(place, undefined) };
    }
    if (code.kind === "color") {
      const same = docs.find((doc) => doc.facet === "token" && doc.passages[0].toLowerCase() === code.name.toLowerCase());
      if (same) return { title: code.name, text: lang === "en" ? `It is the value of ${same.title}. Use its class, not the color by hand.` : `Es el valor de ${same.title}. Usa su clase, no el color a mano.`, source: toHit(same, undefined) };
      const rule = asAnswer("hex", lang);
      return rule && { ...rule, title: lang === "en" ? `${code.name} is not a Vaho color` : `${code.name} no es un color de Vaho` };
    }
    const { name, tokens, route, isKnown } = code.word;
    const token = tokens.map((id) => byId.get(`token:${id}`)).find(Boolean);
    if (!token && !isKnown) return undefined;
    const found = answerFor(name, token, "section" in route ? byId.get(`foundation:${route.id}/${route.section}`) : undefined);
    return found && !token && route.kind === "foundation" && route.id === "colors" ? { ...found, text: byTheme(lang) } : found;
  };

  const askedAnswer = (query: string, ask: Ask, hits: readonly TextHit<DocsDoc>[], meaning: Understanding, lang: "es" | "en", typo?: string): SearchAnswer | undefined => {
    const piece = pieceOf(query, ask.topic);
    const page = pageOf(ask.topic);
    const known = knownAnswer(ask.words || query, lang, ask.kind, query);
    const own = piece && fromPiece(piece.id, ask, meaning.isMobile, lang);
    // Lo escrito para esa página o esa pregunta va antes que lo armado con la ficha, salvo que se nombre la pieza y nada más.
    if (page && ask.kind === "reglas") return pageRules(page, lang) ?? known ?? own;
    // En inglés la ficha solo da la descripción: si las reglas están escritas, van esas.
    if (lang === "en" && known && ask.kind === "reglas") return known;
    // Importar una pieza solo lo contesta su ficha; «cuál uso», mejor la que compara varias.
    if (own && ask.kind !== "cual" && (piece.isExact || ask.kind === "importar")) return own;
    if (known) return known;
    if (own) return own;
    // Sin nombrar ninguna: la pieza de lo primero que se encontró.
    if (ask.topic.length === 0 || ask.kind === "que-es") return undefined;
    // Se corrigió a otra palabra y tampoco es una pieza: «holograma» no es «monograma».
    if (typo && !page && ask.kind === "hacer") return nothingFor(typo, lang);
    const top = hits[0];
    if (top && top.coverage >= MIN_ANSWER_COVERAGE) return top.doc.route.kind === "component" ? fromPiece(top.doc.recommends ?? top.doc.route.id, ask, meaning.isMobile, lang) : undefined;
    return ask.kind === "reglas" ? undefined : nothingFor(ask.words, lang);
  };

  const search = (raw: string): SearchOutcome => {
    const query = spellOut(raw);
    const link = DOC_LINK.exec(query)?.[0];
    if (link) return openedBy(link);
    const meaning = understand(query);
    const { hits, corrected, terms, quote } = rank(query, meaning);
    const snippetOf = (doc: DocsDoc) => quote(doc.passages) ?? quote(doc.verbatim?.split(/\n| · /) ?? []) ?? bestPassage(doc.passages, terms);
    const kept = capPerPage(hits);
    const compared = meaning.compare && compareAnswer(pieceFor(meaning.compare[0]), pieceFor(meaning.compare[1]), languageOf(query));
    const written = corrected ? withFixes(query, corrected) : query;
    const ask = askOf(written);
    const lang = languageOf(query);
    const code = codeQueryOf(raw);
    const missing = missingIn(wordsOf(query).join(" "));
    // Preguntada tal cual, como en los ejemplos: no hay nada que adivinar.
    const asked = wordsOf(raw).join(" ");
    const verbatimId = answers[lang].byQuestion.get(asked);
    const special = (verbatimId ? asAnswer(verbatimId, lang) : undefined) ?? (code && codeAnswer(code, lang)) ?? (missing ? asAnswer(missing, lang) : undefined) ?? compared;
    const answer = special ?? (ask && askedAnswer(written, ask, kept, meaning, lang, corrected && askOf(query)?.words)) ?? (meaning.isQuestion || Object.keys(meaning.facets).length > 0 ? (knownAnswer(written, lang) ?? directAnswer(kept, snippetOf)) : undefined);
    // Lo que ya está en la tarjeta de respuesta no se repite en la lista.
    const listed = answer ? kept.filter((hit) => hit.doc.id !== answer.source.id) : kept;
    const isAsked = Boolean(ask) || meaning.isQuestion;
    const unanswered = answer ? answer.isFallback === true : listed.length === 0 || isAsked;
    return { answer, unanswered, corrected: code && answer ? undefined : corrected, groups: toGroups(listed, snippetOf, locale) };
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
function toGroups(hits: readonly TextHit<DocsDoc>[], snippetOf: (doc: DocsDoc) => string | undefined, locale: LocaleId): SearchHitGroup[] {
  return AREAS.map((area) => ({ area, items: hits.filter((hit) => hit.doc.area === area).slice(0, MAX_PER_AREA) }))
    .filter(({ items }) => items.length > 0)
    .sort((a, b) => b.items[0].score - a.items[0].score)
    .map(({ area, items }) => ({ id: area, label: resolveLocalized(AREA_LABEL[area], locale), hits: items.map(({ doc }) => toHit(doc, snippetOf(doc))) }));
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
function compareAnswer(a: DocsDoc | undefined, b: DocsDoc | undefined, lang: "es" | "en"): SearchAnswer | undefined {
  if (!a || !b || a.id === b.id) return undefined;
  const idOf = (doc: DocsDoc) => (doc.route.kind === "component" ? doc.route.id : "");
  const about = (doc: DocsDoc) => {
    const entry = findEntry(idOf(doc));
    return entry ? resolveLocalized(entry.description, lang) : doc.passages[0];
  };
  const instead = lang === "en" ? undefined : findEntry(idOf(a))?.choose?.instead.find((item) => item.use === idOf(b));
  const lines = [`${a.title}: ${about(a)}`, `${b.title}: ${about(b)}`, instead && `Elige ${b.title} para esto: ${instead.need.replace(/\.$/, "")}.`];
  return { title: `${a.title} ${lang === "en" ? "or" : "o"} ${b.title}`, text: clean(lines.filter(Boolean).join("\n")), source: toHit({ ...a, route: { kind: "component", id: idOf(a), section: "cuando" } }, undefined) };
}
