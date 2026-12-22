/**
 * Leer un número escrito a mano en Colombia y España: el punto separa los miles y la coma los
 * decimales («25.000», «12,5»). También vale el punto decimal («12.5»), que es el que traen algunos
 * teclados. Lo comparten `NumberField` de la web y el de la app.
 */

/** «25.000», «1.250.000,50»: grupos de tres tras el punto. «0.125» no: un miles no empieza en cero. */
const DOT_THOUSANDS = /^-?[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/;
/** Con un solo grupo, «1.125» es dudoso: si el campo admite tantos decimales, es un decimal. */
const SINGLE_GROUP = /^-?\d+\.\d{3}$/;
const THOUSANDS_DIGITS = 3;

/** `null` si no hay número todavía («», «-») o si no se entiende. */
export function parseNumber(raw: string, decimals = 0): number | null {
  const text = raw.replace(/\s/g, "");
  const isDecimal = SINGLE_GROUP.test(text) && decimals >= THOUSANDS_DIGITS;
  const normalized = (DOT_THOUSANDS.test(text) && !isDecimal ? text.replace(/\./g, "") : text).replace(",", ".");
  if (!/\d/.test(normalized)) return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}
