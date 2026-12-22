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
  /** Cuánto pesa frente a los demás; 1 si no se dice. */
  weight?: number;
}

export interface TextHit<T extends TextDoc> {
  doc: T;
  score: number;
}

export interface TextQuery<T extends TextDoc> {
  text: string;
  /** Palabras que ayudan pero no hacen falta («iPhone», «mide»). Van en su raíz. */
  optional?: ReadonlySet<string>;
  boost?: (doc: T) => number;
  limit?: number;
}

export interface TextResult<T extends TextDoc> {
  hits: TextHit<T>[];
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
const MIN_RELATIVE = 0.22;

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
  /** Una palabra real por raíz, para decir qué se corrigió. */
  const surface = new Map<string, string>();
  docs.forEach((doc, index) => addDoc(doc, index, postings, surface));
  const vocabulary = [...postings.keys()].sort();
  const groups = buildSynonyms(synonyms);
  const titles = docs.map((doc) => normalizeSearch(doc.title));
  const idf = (term: string) => Math.log(1 + docs.length / (1 + (postings.get(term)?.size ?? 0)));

  const search = ({ text, optional, boost, limit = 60 }: TextQuery<T>): TextResult<T> => {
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
      const alternatives = alternativesFor(root, { postings, vocabulary, related: groups.related, completes: typing && position === words.length - 1 });
      if (alternatives.corrected) corrections.set(word, surface.get(alternatives.corrected) ?? alternatives.corrected);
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

    const phrase = normalizeSearch(text);
    const ranked: TextHit<T>[] = [];
    scores.forEach(({ score, found }, index) => {
      const coverage = needed ? found / needed : 1;
      if (coverage < MIN_COVERAGE) return;
      const doc = docs[index];
      ranked.push({ doc, score: score * coverage * coverage * titleBonus(titles[index], phrase) * (doc.weight ?? 1) * (boost?.(doc) ?? 1) });
    });
    ranked.sort((a, b) => b.score - a.score);
    const floor = (ranked[0]?.score ?? 0) * MIN_RELATIVE;
    const corrected = corrections.size ? folded.replace(/[\p{L}\p{N}]+/gu, (word) => corrections.get(word) ?? word) : undefined;
    return { hits: ranked.filter((hit) => hit.score >= floor).slice(0, limit), corrected, terms };
  };
  return { search };
}

const titleBonus = (title: string, phrase: string): number => {
  if (title === phrase) return 2.2;
  if (title.startsWith(phrase)) return 1.4;
  return phrase.length > 3 && title.includes(phrase) ? 1.25 : 1;
};

function addDoc(doc: TextDoc, index: number, postings: Map<string, Map<number, number>>, surface: Map<string, string>): void {
  for (const field of FIELDS) {
    const words = wordsOf(doc[field] ?? "");
    const counts = new Map<string, number>();
    for (const word of words) {
      const root = stem(word);
      counts.set(root, (counts.get(root) ?? 0) + 1);
      const known = surface.get(root);
      if (!known || word.length < known.length) surface.set(root, word);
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
  related: Synonyms["related"];
  /** Es la palabra que se está escribiendo: puede estar a medias. */
  completes: boolean;
}

function alternativesFor(root: string, { postings, vocabulary, related, completes }: Lookup): { terms: Map<string, number>; corrected?: string } {
  const terms = new Map<string, number>();
  if (postings.has(root)) terms.set(root, 1);
  related.get(root)?.forEach((term) => terms.set(term, Math.max(terms.get(term) ?? 0, SYNONYM)));
  if (root.length >= 3 || completes) {
    for (const term of startingWith(vocabulary, root)) if (!terms.has(term)) terms.set(term, PREFIX);
  }
  if (terms.size || root.length < 4) return { terms };
  const max = root.length >= 8 ? 2 : 1;
  const candidates = new Set([...vocabulary, ...related.keys()]);
  let closest: { term: string; distance: number } | undefined;
  for (const term of candidates) {
    if (term.length < 3) continue;
    const distance = editDistance(root, term, max);
    if (distance <= max && (!closest || distance < closest.distance || (distance === closest.distance && term[0] === root[0] && closest.term[0] !== root[0]))) closest = { term, distance };
  }
  if (!closest) return { terms };
  terms.set(closest.term, TYPO);
  related.get(closest.term)?.forEach((term) => terms.set(term, TYPO * SYNONYM));
  return { terms, corrected: closest.term };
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
    const score = found - text.length / 2000;
    if (!best || score > best.score) best = { text, score };
  }
  return best?.text;
}
