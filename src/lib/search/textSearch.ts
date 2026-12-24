import { normalizeSearch } from "./personSearch";
import { editDistance, stem, wordsOf } from "./textStem";

/**
 * Un buscador de texto en memoria: raíces de palabras, sinónimos, principio de palabra, errores al
 * teclear y peso por campo. No sabe de qué va el contenido; eso lo pone quien le da los documentos.
 */
export interface TextDoc {
  id: string;
  title: string;
  /** De qué forma parte: la página o la pieza. Cuenta para encontrarlo, menos que el título. */
  context?: string;
  /** Palabras por las que se encuentra y que no se ven. */
  keywords?: string;
  body?: string;
  /** Lo que solo se encuentra copiado tal cual (código, un ejemplo de lo que no va): no cuenta por palabras sueltas. */
  verbatim?: string;
  /** Cuánto pesa frente a los demás; 1 si no se dice. */
  weight?: number;
}

export interface TextHit<T extends TextDoc> {
  doc: T;
  score: number;
  /** Qué parte de lo que se escribió tiene, de 0 a 1. */
  coverage: number;
}

export interface TextQuery<T extends TextDoc> {
  text: string;
  /** Palabras que ayudan pero no hacen falta («iPhone», «mide»). Van en su raíz. */
  optional?: ReadonlySet<string>;
  boost?: (doc: T) => number;
  /** Va delante de todo sin tapar lo demás: no cuenta para decidir qué es ruido. */
  pin?: (doc: T) => boolean;
  /** Qué parte de la nota del primero hace falta para salir; `MIN_RELATIVE` si no se dice. */
  minRelative?: (doc: T) => number;
  limit?: number;
}

export interface TextResult<T extends TextDoc> {
  hits: TextHit<T>[];
  /** La frase del documento donde está, tal cual, lo que se pegó. */
  quote: (texts: readonly string[]) => string | undefined;
  /** La consulta con lo mal escrito corregido, si hubo que corregir. */
  corrected?: string;
  /** Raíces de lo buscado, con sus sinónimos: sirven para elegir la mejor frase. */
  terms: ReadonlySet<string>;
}

const FIELD_WEIGHT = { title: 9, context: 5, keywords: 5, body: 2 } as const;
type Field = keyof typeof FIELD_WEIGHT;
const FIELDS = Object.keys(FIELD_WEIGHT) as Field[];

const SYNONYM = 0.8;
const PREFIX = 0.6;
const TYPO = 0.5;
/** Cuántas palabras largas se miran como mucho al completar «desl…». */
const MAX_PREFIX_TERMS = 60;
/** Menos de esto de la consulta encontrado no es un resultado. */
const MIN_COVERAGE = 0.5;
/** Un resultado mucho peor que el primero es ruido. */
export const MIN_RELATIVE = 0.22;
/** Desde cuántas palabras lo escrito se busca también tal cual: es una frase copiada, no un tema. */
const QUOTE_WORDS = 3;
/** Un texto largo se busca por trozos, así aparece aunque se haya copiado con algo de más o de menos. */
const CHUNK_WORDS = 4;
const LONG_QUOTE = 9;
const MAX_CHUNKS = 10;
/** Una frase larga copiada entera, frente a otra que solo comparte sus trozos. */
const WHOLE_QUOTE = 1.5;
/** Cuántos de los trozos tienen que estar. */
const MIN_CHUNKS = 0.5;
/** Tener la frase entera pesa más que tener sus palabras; en el código, algo menos. */
const QUOTE_BONUS = 40;
const VERBATIM_BONUS = 24;

/** Palabras que no distinguen nada. */
const STOPWORDS = new Set(
  "a al algo alguna alguno ante aqui asi aun con como cual cuales cuando cuanto cuanta cuantos cuantas de debe debo del desde donde dos el ella en entre es esa ese eso esta este esto estos esas esos estas fue hace hacer hacen hago hay la las le les lo los mas me mi mis muy no nos o para pero por porque puede puedo pueden que quien quiero se ser si sin sirve sobre son su sus tambien te tengo tener tiene tienen toca tu tus un una uno unas unos usa uso usar va van voy y ya necesito poner pongo the of to in is an and for with how what when where which do does can i my it on use".split(" ")
);

export interface TextIndex<T extends TextDoc> {
  search: (query: TextQuery<T>) => TextResult<T>;
}

/** `synonyms`: grupos de palabras que valen lo mismo; pueden tener más de una («ventana emergente»). */
export function createTextIndex<T extends TextDoc>(docs: readonly T[], synonyms: readonly (readonly string[])[] = []): TextIndex<T> {
  const postings = new Map<string, Map<number, number>>();
  /** Las palabras reales de cada raíz: con ellas se corrige lo mal escrito y se dice qué se corrigió. */
  const surface = new Map<string, Set<string>>();
  docs.forEach((doc, index) => addDoc(doc, index, postings, surface));
  const vocabulary = [...postings.keys()].sort();
  const groups = buildSynonyms(synonyms);
  const titles = docs.map((doc) => normalizeSearch(doc.title));
  const readable = docs.map((doc) => plain([doc.title, doc.body].filter(Boolean).join(" ")));
  const verbatim = docs.map((doc) => (doc.verbatim ? plain(doc.verbatim) : ""));
  const idf = (term: string) => Math.log(1 + docs.length / (1 + (postings.get(term)?.size ?? 0)));

  const search = ({ text, optional, boost, pin, minRelative, limit = 60 }: TextQuery<T>): TextResult<T> => {
    const folded = applyPhrases(normalizeSearch(text), groups.phrases);
    const all = [...new Set(wordsOf(folded))];
    const meaningful = all.filter((word) => !STOPWORDS.has(word));
    const words = meaningful.length ? meaningful : all;
    const typing = !/\s$/.test(text);
    const corrections = new Map<string, string>();
    const terms = new Set<string>();
    const scores = new Map<number, { score: number; found: number }>();
    let needed = 0;

    words.forEach((word, position) => {
      const root = stem(word);
      const isOptional = optional?.has(root) ?? false;
      const alternatives = alternativesFor(word, root, { postings, vocabulary, surface, related: groups.related, completes: typing && position === words.length - 1 });
      if (alternatives.corrected) corrections.set(word, alternatives.corrected);
      const best = new Map<number, number>();
      for (const [term, weight] of alternatives.terms) {
        terms.add(term);
        const rarity = idf(term);
        postings.get(term)?.forEach((value, index) => best.set(index, Math.max(best.get(index) ?? 0, value * weight * rarity)));
      }
      if (!isOptional) needed += 1;
      best.forEach((value, index) => {
        const current = scores.get(index) ?? { score: 0, found: 0 };
        scores.set(index, { score: current.score + value * (isOptional ? 0.5 : 1), found: current.found + (isOptional ? 0 : 1) });
      });
    });

    // Una frase copiada, o un nombre del código que no está en el texto: se busca tal cual.
    const chunks = all.length >= QUOTE_WORDS || corrections.size > 0 || terms.size === 0 ? chunksOf(plain(text)) : [];
    const quoted = new Map<number, number>();
    if (chunks.length) {
      docs.forEach((_, index) => {
        const bonus = Math.max(QUOTE_BONUS * shareOf(chunks, readable[index]), VERBATIM_BONUS * shareOf(chunks, verbatim[index]));
        if (bonus > 0) quoted.set(index, bonus);
      });
    }

    const phrase = normalizeSearch(text);
    const ranked: TextHit<T>[] = [];
    const pinned: TextHit<T>[] = [];
    for (const index of new Set([...scores.keys(), ...quoted.keys()])) {
      const { score, found } = scores.get(index) ?? { score: 0, found: 0 };
      const quote = quoted.get(index) ?? 0;
      const coverage = needed ? found / needed : 1;
      if (coverage < MIN_COVERAGE && !quote) continue;
      const doc = docs[index];
      const total = (score * coverage * coverage + quote) * titleBonus(titles[index], phrase) * (doc.weight ?? 1) * (boost?.(doc) ?? 1);
      (pin?.(doc) ? pinned : ranked).push({ doc, score: total, coverage: quote ? 1 : coverage });
    }
    ranked.sort((a, b) => b.score - a.score);
    const best = ranked[0]?.score ?? 0;
    const kept = ranked.filter((hit) => hit.score >= best * (minRelative?.(hit.doc) ?? MIN_RELATIVE));
    const first = pinned.map((hit) => ({ ...hit, score: Math.max(hit.score, best + 1) }));
    // Si lo escrito está tal cual en algún sitio, no estaba mal escrito.
    const corrected = corrections.size && !quoted.size ? folded.replace(/[\p{L}\p{N}]+/gu, (word) => corrections.get(word) ?? word) : undefined;
    const quote = (texts: readonly string[]) => (chunks.length ? texts.find((item) => shareOf(chunks, plain(item)) > 0) : undefined);
    return { hits: [...first, ...kept].slice(0, limit), corrected, terms, quote };
  };
  return { search };
}

/** El texto en palabras separadas por un espacio, sin tildes ni signos: así se comparan frases enteras. */
const plain = (text: string): string => ` ${normalizeSearch(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(" ")} `;

/** La frase entera o, si es larga, sus trozos repartidos de principio a fin. */
function chunksOf(phrase: string): string[] {
  const words = phrase.trim().split(" ").filter(Boolean);
  if (words.join("").length < 4) return [];
  if (words.length < LONG_QUOTE) return [phrase];
  const all: string[] = [];
  for (let index = 0; index + CHUNK_WORDS <= words.length; index += CHUNK_WORDS) all.push(` ${words.slice(index, index + CHUNK_WORDS).join(" ")} `);
  const step = Math.max(1, all.length / MAX_CHUNKS);
  return Array.from({ length: Math.min(all.length, MAX_CHUNKS) }, (_, index) => all[Math.floor(index * step)]);
}

/** Qué parte de los trozos está en el texto; por debajo de la mitad es coincidencia. */
function shareOf(chunks: readonly string[], text: string): number {
  if (!text) return 0;
  // Entera y en orden es la frase misma; con todos sus trozos, casi.
  if (chunks.length > 1 && text.includes(chunks[0]) && text.includes(` ${chunks.map((chunk) => chunk.trim()).join(" ")} `)) return WHOLE_QUOTE;
  const share = chunks.filter((chunk) => text.includes(chunk)).length / chunks.length;
  return share >= MIN_CHUNKS ? share : 0;
}

const titleBonus = (title: string, phrase: string): number => {
  if (title === phrase) return 2.2;
  if (title.startsWith(phrase)) return 1.4;
  return phrase.length > 3 && title.includes(phrase) ? 1.25 : 1;
};

function addDoc(doc: TextDoc, index: number, postings: Map<string, Map<number, number>>, surface: Map<string, Set<string>>): void {
  for (const field of FIELDS) {
    const words = wordsOf(doc[field] ?? "");
    const counts = new Map<string, number>();
    for (const word of words) {
      const root = stem(word);
      counts.set(root, (counts.get(root) ?? 0) + 1);
      surface.set(root, (surface.get(root) ?? new Set()).add(word));
    }
    // En un campo largo, una palabra suelta dice menos.
    const length = 1 + words.length / (field === "body" ? 60 : 6);
    counts.forEach((count, root) => {
      const entry = postings.get(root) ?? new Map<number, number>();
      const value = (FIELD_WEIGHT[field] * count) / (count + 0.6 * length);
      entry.set(index, (entry.get(index) ?? 0) + value);
      postings.set(root, entry);
    });
  }
}

interface Synonyms {
  related: ReadonlyMap<string, ReadonlySet<string>>;
  phrases: readonly { from: string; to: string }[];
}

function buildSynonyms(groups: readonly (readonly string[])[]): Synonyms {
  const related = new Map<string, Set<string>>();
  const phrases: { from: string; to: string }[] = [];
  for (const group of groups) {
    const folded = group.map(normalizeSearch);
    const single = folded.filter((item) => !item.includes(" "));
    const roots = single.map(stem);
    for (const root of roots) related.set(root, new Set([...(related.get(root) ?? []), ...roots.filter((other) => other !== root)]));
    for (const phrase of folded.filter((item) => item.includes(" "))) phrases.push({ from: phrase, to: single[0] });
  }
  phrases.sort((a, b) => b.from.length - a.from.length);
  return { related, phrases };
}

const applyPhrases = (text: string, phrases: Synonyms["phrases"]): string =>
  phrases.reduce((current, { from, to }) => ` ${current} `.replaceAll(` ${from} `, ` ${to} `).trim(), text);

interface Lookup {
  postings: ReadonlyMap<string, unknown>;
  vocabulary: readonly string[];
  surface: ReadonlyMap<string, ReadonlySet<string>>;
  related: Synonyms["related"];
  /** Es la palabra que se está escribiendo: puede estar a medias. */
  completes: boolean;
}

function alternativesFor(word: string, root: string, lookup: Lookup): { terms: Map<string, number>; corrected?: string } {
  const { postings, vocabulary, related, completes } = lookup;
  const terms = new Map<string, number>();
  if (postings.has(root)) terms.set(root, 1);
  related.get(root)?.forEach((term) => terms.set(term, Math.max(terms.get(term) ?? 0, SYNONYM)));
  // Una raíz muy corta abre demasiado: «pagado» (pag-) no es «página».
  const prefix = root.length > 3 ? root : word;
  if (prefix.length >= 3 || completes) {
    for (const term of startingWith(vocabulary, prefix)) if (!terms.has(term)) terms.set(term, PREFIX);
  }
  if (terms.size || word.length < 4) return { terms };
  const closest = closestTo(word, lookup);
  if (!closest) return { terms };
  terms.set(closest.term, TYPO);
  related.get(closest.term)?.forEach((term) => terms.set(term, TYPO * SYNONYM));
  return { terms, corrected: closest.word };
}

/** La palabra real más parecida. Se comparan palabras y no raíces: «modla» está a un paso de «modal», no de «modo». */
function closestTo(word: string, { vocabulary, surface, related }: Lookup): { term: string; word: string } | undefined {
  const max = word.length >= 8 ? 2 : 1;
  let closest: { term: string; word: string; distance: number } | undefined;
  for (const term of new Set([...vocabulary, ...related.keys()])) {
    if (term.length < 3) continue;
    for (const real of surface.get(term) ?? [term]) {
      const distance = editDistance(word, real, max);
      if (distance <= max && (!closest || distance < closest.distance || (distance === closest.distance && real[0] === word[0] && closest.word[0] !== word[0]))) closest = { term, word: real, distance };
    }
  }
  return closest;
}

/** Las palabras que empiezan así, por búsqueda binaria. */
function startingWith(vocabulary: readonly string[], prefix: string): string[] {
  let low = 0;
  let high = vocabulary.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (vocabulary[middle] < prefix) low = middle + 1;
    else high = middle;
  }
  const found: string[] = [];
  for (let index = low; index < vocabulary.length && found.length < MAX_PREFIX_TERMS && vocabulary[index].startsWith(prefix); index += 1) found.push(vocabulary[index]);
  return found;
}

/** De varias frases, la que mejor responde: la que tiene más de lo buscado; si empatan, la más corta. */
export function bestPassage(passages: readonly string[], terms: ReadonlySet<string>): string | undefined {
  let best: { text: string; score: number } | undefined;
  for (const text of passages) {
    const roots = new Set(wordsOf(text).map(stem));
    let found = 0;
    terms.forEach((term) => {
      if (roots.has(term)) found += 1;
    });
    // «ni en» no explica nada: un trozo suelto solo sale si no hay otro.
    const score = found - text.length / 2000 - (text.trim().split(/\s+/).length < 3 ? 1.5 : 0);
    if (!best || score > best.score) best = { text, score };
  }
  return best?.text;
}
