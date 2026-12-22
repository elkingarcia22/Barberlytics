import type { VoiceGender } from "./voiceTypes";

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
}

/** Nombres de voces de sistema (macOS, Windows, Edge, Chrome) para reconocer si suenan a hombre o a mujer. */
const MALE_NAMES = /\b(jorge|juan|diego|carlos|gonzalo|[aá]lvaro|ra[uú]l|pablo|dar[ií]o|gerardo|alonso|tom[aá]s|andr[eé]s|eddy|reed|rocko|grandpa|emilio|federico|lorenzo|mateo|sergio|jos[eé]|alex|arnau|manuel|enrique|guy|davis|andrew|brian|christopher|eric|daniel|fred|aaron|tom|liam|ryan)\b/i;
const FEMALE_NAMES = /\b(paulina|m[oó]nica|marisol|elvira|dalia|salom[eé]|helena|laura|sabina|luc[ií]a|elena|ximena|camila|valentina|paloma|catalina|google espa[nñ]ol|samantha|victoria|karen|moira|tessa|zira|aria|jenny|michelle|sara|shelley|flo|sandy)\b/i;
/** Las voces neuronales suenan mucho más naturales: «Online (Natural)» en Edge, «Premium/Enhanced» en macOS. */
const NATURAL = /natural|neural|online|premium|enhanced|mejorad/i;

/**
 * Elige la voz con la que habla Clipper: del mismo idioma (mejor de la misma región), natural si la
 * hay y, entre ellas, del género pedido. `null` si el navegador no tiene ninguna del idioma.
 */
export function pickVoice(voices: readonly VoiceLike[], lang: string, gender: VoiceGender = "male"): VoiceLike | null {
  const language = lang.slice(0, 2).toLowerCase();
  const wanted = gender === "male" ? MALE_NAMES : FEMALE_NAMES;
  const other = gender === "male" ? FEMALE_NAMES : MALE_NAMES;
  const score = (voice: VoiceLike) =>
    (voice.lang.toLowerCase().replace("_", "-") === lang.toLowerCase() ? 3 : 0) +
    (NATURAL.test(voice.name) ? 4 : 0) +
    (wanted.test(voice.name) ? 6 : 0) -
    (other.test(voice.name) ? 6 : 0);
  const candidates = voices.filter((voice) => voice.lang.toLowerCase().startsWith(language));
  if (candidates.length === 0) return null;
  return candidates.reduce((best, voice) => (score(voice) > score(best) ? voice : best));
}

/** El texto tal como se dice: sin markdown, enlaces, emoji ni flechas; los separadores se vuelven pausas. */
export function toSpeech(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#>~]/g, "")
    .replace(/(?:[•*]\s*){2,}/g, "")
    .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/([^.:!?\s])\s*\n+\s*/g, "$1. ")
    .replace(/\s*\n+\s*/g, " ")
    .replace(/\s*(→|·|•|—)\s*/g, ", ")
    .replace(/\.{2,}/g, ".")
    .replace(/\s+,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}
