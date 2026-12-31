import type { SearchHit, SearchHitGroup, SearchOutcome } from "@/components/search";
import { searchHelp } from "@/lib/help/search";
import type { HelpRole, HelpSearchDoc } from "@/lib/help/types";
import { matchesPerson, normalizeSearch, type SearchablePerson } from "@/lib/search/personSearch";
import { MIN_RELATIVE, createTextIndex, type TextDoc, type TextHit, type TextIndex, type TextResult } from "@/lib/search/textSearch";
import { stem } from "@/lib/search/textStem";
import { ACTION_WORDS, KIND_WORDS, SHOP_SYNONYMS } from "./searchWords";

/**
 * El buscador de la aplicación: el mismo motor de texto de la documentación (raíces, sinónimos, palabras a
 * medias y errores al teclear) con lo de la barbería. No sabe de permisos: solo recibe lo que quien busca puede ver.
 */
export type AppSearchGroup = "screens" | "customers" | "team" | "services" | "products" | "appointments" | "settings" | "help";

/** A dónde ir, a quién abrir, qué se vende, qué cita es, qué se ajusta; la ayuda, al final. */
const GROUP_ORDER: readonly AppSearchGroup[] = ["screens", "customers", "team", "services", "products", "appointments", "settings", "help"];

export interface AppSearchDoc extends TextDoc {
  group: Exclude<AppSearchGroup, "help" | "appointments">;
  hit: SearchHit;
  /** Si es una persona, se busca por su nombre, su celular o su correo, como en el resto de la aplicación. */
  person?: SearchablePerson;
}

export interface AppSearchHelp {
  docs: readonly HelpSearchDoc[];
  role: HelpRole;
  toHit: (doc: HelpSearchDoc) => SearchHit;
}

export interface AppSearchInput {
  docs: readonly AppSearchDoc[];
  help?: AppSearchHelp;
  /** Las citas traen su propio motor (estados, días, horas): aquí solo se colocan. */
  appointments?: (query: string) => readonly SearchHit[];
  labels: Readonly<Record<AppSearchGroup, string>>;
}

export interface AppSearch {
  search: (query: string) => SearchOutcome;
  find: (id: string) => SearchHit | undefined;
}

const MAX_PER_GROUP = 30;
/** Una pregunta se responde con la ayuda; lo demás solo asoma unos pocos artículos. */
const HELP_IN_ALL = 3;
const MAX_HELP = 8;
/** Un artículo mucho peor que el primero es ruido. */
const HELP_MIN_RELATIVE = 0.5;
/** Con menos letras, un trozo suelto está en casi cualquier nombre: tiene que empezar por ellas. */
const MIN_INNER_MATCH = 3;
const FULL_COVERAGE = 0.99;

/** Las pantallas y los ajustes se nombran de muchas formas: valen aunque su palabra no sea la principal. */
const PLACE_MIN_RELATIVE = 0.08;
const minRelative = (doc: AppSearchDoc): number => (doc.group === "screens" || doc.group === "settings" ? PLACE_MIN_RELATIVE : MIN_RELATIVE);

const QUESTION_START = /^(cuanto|cuanta|cuantos|cuantas|cual|cuales|quien|quienes|que|como|cuando|donde|por que|how|what|which|who|when|where|why)\b/;

/** «¿Cuánto vendí ayer?» se le pregunta a Clipper; «nómina» se abre. */
export const isQuestion = (query: string): boolean => /[¿?]/.test(query) || (QUESTION_START.test(normalizeSearch(query)) && normalizeSearch(query).includes(" "));

const OPTIONAL: ReadonlySet<string> = new Set(ACTION_WORDS.map((word) => stem(word)));

type SearchKind = AppSearchDoc["group"] | "appointments";

/** «cliente andrés»: el tipo y lo que se busca de él. */
function splitKind(query: string): { kind?: SearchKind; text: string } {
  const [first = "", ...rest] = query.trim().split(/\s+/);
  const kind = KIND_WORDS[normalizeSearch(first)];
  return kind && rest.length > 0 ? { kind, text: rest.join(" ") } : { text: query };
}

const startsAWord = (name: string, needle: string): boolean => ` ${normalizeSearch(name)}`.includes(` ${needle}`);

/** Las personas que coinciden con lo escrito; primero aquellas con un nombre que empieza así. */
function findPeople(docs: readonly AppSearchDoc[], text: string): AppSearchDoc[] {
  const needle = normalizeSearch(text);
  if (needle.length < 2) return [];
  // El dominio del correo lo comparte todo el equipo: solo cuenta si se escribe la arroba.
  const personOf = ({ name, phone, email }: SearchablePerson): SearchablePerson => ({ name, phone, email: needle.includes("@") ? email : email?.split("@")[0] });
  const found = docs.filter((doc) => doc.person && matchesPerson(personOf(doc.person), text));
  const leading = found.filter((doc) => startsAWord(doc.title, needle));
  if (needle.length < MIN_INNER_MATCH) return leading;
  return [...leading, ...found.filter((doc) => !leading.includes(doc))];
}

/** Si algo tiene todo lo escrito, lo que solo tiene una parte sobra. */
function dropPartial(hits: readonly TextHit<AppSearchDoc>[], hasWhole: boolean): readonly TextHit<AppSearchDoc>[] {
  const whole = hits.filter((hit) => hit.coverage >= FULL_COVERAGE);
  return hasWhole || whole.length > 0 ? whole : hits;
}

/**
 * Primero, las palabras tal cual (y sus sinónimos): «barba» no es «barbero». Solo si no hay nada entero se miran a
 * medias, mientras se escribe, o corregidas.
 */
function findText(index: TextIndex<AppSearchDoc>, text: string, limit: number): TextResult<AppSearchDoc> {
  const query = { text, optional: OPTIONAL, limit, minRelative };
  const exact = index.search({ ...query, exact: true });
  return exact.hits.some((hit) => hit.coverage >= FULL_COVERAGE) ? exact : index.search(query);
}

/** «cambiar logo» en la ayuda es «logo»: si no, salen todos los artículos que cambian algo. */
function withoutActions(query: string): string {
  const words = query.split(/\s+/).filter((word) => !ACTION_WORDS.includes(normalizeSearch(word)));
  return words.length > 0 ? words.join(" ") : query;
}

function findHelp(help: AppSearchHelp | undefined, query: string, asked: boolean): SearchHit[] {
  if (!help) return [];
  const hits = searchHelp(help.docs, asked ? query : withoutActions(query), { role: help.role, typing: true, limit: MAX_HELP });
  const byId = new Map(help.docs.map((doc) => [doc.id, doc]));
  const best = hits[0]?.score ?? 0;
  return hits
    .filter((hit) => hit.score >= best * HELP_MIN_RELATIVE)
    .flatMap((hit) => {
      const doc = byId.get(hit.id);
      return doc ? [help.toHit(doc)] : [];
    });
}

/** Siempre en el mismo orden, salvo que lo escrito sea el nombre exacto de algo: eso va delante. */
function orderGroups(groups: readonly SearchHitGroup[], query: string, asked: boolean): SearchHitGroup[] {
  const name = normalizeSearch(query);
  const isFirst = (group: SearchHitGroup) => (asked ? group.id === "help" : normalizeSearch(group.hits[0]?.title ?? "") === name);
  const first = groups.find(isFirst);
  return first ? [first, ...groups.filter((group) => group !== first)] : [...groups];
}

export function createAppSearch({ docs, help, appointments, labels }: AppSearchInput): AppSearch {
  // Se arma con la primera búsqueda: abrir la ventana no espera por él.
  let index: TextIndex<AppSearchDoc> | undefined;
  const indexed = () => (index ??= createTextIndex(docs, SHOP_SYNONYMS));

  const lookUp = (text: string, kind?: SearchKind) => {
    const inKind = (doc: AppSearchDoc) => !kind || doc.group === kind;
    const people = findPeople(docs, text).filter(inKind);
    const result = findText(indexed(), text, docs.length);
    // Con personas encontradas por su nombre no hace falta adivinar otras parecidas.
    const others = result.hits.filter(({ doc }) => inKind(doc) && !(people.length > 0 && doc.person));
    return { people, others, corrected: people.length === 0 ? result.corrected : undefined };
  };

  const search = (query: string): SearchOutcome => {
    if (!normalizeSearch(query)) return { groups: [] };
    const asked = isQuestion(query);
    const { kind, text } = splitKind(query);
    // Una pregunta no busca citas. «cita marcela» son solo sus citas.
    const booked = asked || !appointments ? [] : appointments(kind === "appointments" ? text : query);
    if (kind === "appointments" && booked.length > 0) return { groups: [{ id: kind, label: labels.appointments, hits: booked }] };
    const narrowed = kind ? lookUp(text, kind) : undefined;
    const { people, others, corrected } = narrowed && narrowed.people.length + narrowed.others.length > 0 ? narrowed : lookUp(query);
    const found = [...people, ...dropPartial(others, people.length > 0).map((hit) => hit.doc)];
    // Buscando a alguien, un artículo que use ese nombre de ejemplo no ayuda.
    const articles = people.length > 0 && !asked ? [] : findHelp(help, query, asked);
    const groups = GROUP_ORDER.map((id): SearchHitGroup => {
      if (id === "help") return { id, label: labels.help, hits: articles, maxInAll: asked ? undefined : HELP_IN_ALL };
      if (id === "appointments") return { id, label: labels.appointments, hits: booked };
      return { id, label: labels[id], hits: found.filter((doc) => doc.group === id).slice(0, MAX_PER_GROUP).map((doc) => doc.hit) };
    }).filter((group) => group.hits.length > 0);
    return { groups: orderGroups(groups, query, asked), corrected: found.length > 0 ? corrected : undefined, isQuestion: asked };
  };

  const find = (id: string): SearchHit | undefined => {
    const known = docs.find((doc) => doc.id === id);
    if (known) return known.hit;
    const article = help?.docs.find((doc) => help.toHit(doc).id === id);
    return article && help ? help.toHit(article) : undefined;
  };

  return { search, find };
}
