import { normalizeSearch } from "./personSearch";

/**
 * De un texto a las raíces con las que se compara: sin tildes, sin plural y sin terminación, así
 * «deslizar», «desliza» y «deslizamiento» son la misma palabra. Es una raíz ligera para español que
 * no estropea los nombres en inglés del código.
 */

/** Las terminaciones, de la más larga a la más corta: se quita solo una. */
const SUFFIXES = ["amientos", "imientos", "amiento", "imiento", "aciones", "iciones", "uciones", "adores", "adoras", "ablemente", "acion", "icion", "ucion", "mente", "ando", "iendo", "ador", "adora", "ados", "adas", "idos", "idas", "aron", "ieron", "arse", "erse", "irse", "arlo", "arla", "ado", "ada", "ido", "ida", "aba", "ar", "er", "ir", "an", "en", "es", "as", "os", "a", "e", "o", "s"];
/** Lo que queda después de quitar la terminación no puede ser tan corto que ya no diga nada. */
const MIN_STEM = 3;
/** Palabras que al quitarles la terminación se confunden con otra: «tres puntos» no es `Tree`, «pagado» no es `Page` ni «datos» son fechas. */
const WHOLE_WORDS = new Set(["tres", "tree", "page", "pages", "date"]);

export function stem(word: string): string {
  if (word.length <= MIN_STEM || /\d/.test(word) || WHOLE_WORDS.has(word)) return word;
  for (const suffix of SUFFIXES) {
    if (word.endsWith(suffix) && word.length - suffix.length >= MIN_STEM) return word.slice(0, -suffix.length);
  }
  return word;
}

/** «44px» y «44 px» son lo mismo. */
const UNIT = /(\d)(px|ms|pt|dp|rem|em|vh|vw|dvh)\b/gi;

/** Las palabras de un texto, sin tildes ni signos; `ThemaTabs` da también «thema» y «tabs». */
export function wordsOf(raw: string): string[] {
  const text = raw.replace(UNIT, "$1 $2");
  const split = text.replace(/([\p{Ll}\d])(\p{Lu})/gu, "$1 $2");
  const words = normalizeSearch(split).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (split === text) return words;
  // El nombre entero también: «thematabs» lo escribe quien lo copia del código.
  const joined = normalizeSearch(text).split(/[^\p{L}\p{N}]+/u).filter((word) => word && !words.includes(word));
  return [...words, ...joined];
}

/** Cuántas letras hay que cambiar para ir de una palabra a otra; deja de contar al pasar de `max`. */
export function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  let beforePrevious: number[] = [];
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost);
      // Dos letras cambiadas de sitio («btoon») es un solo error.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) best = Math.min(best, beforePrevious[j - 2] + 1);
      row.push(best);
    }
    if (Math.min(...row) > max) return max + 1;
    beforePrevious = previous;
    previous = row;
  }
  return previous[b.length];
}
