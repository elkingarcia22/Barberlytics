/**
 * El texto con formato se guarda como HTML. Lo que se escribió antes en un `Textarea` es texto plano:
 * `toRichHtml` lo convierte para que los dos se lean y se editen igual, sin migrar datos.
 */

/** Una etiqueta de formato de verdad: `<p>`, `</li>`, `<a href="…">`. `<<codigo>>` y «a < b» no lo son. */
const FORMAT_TAG = /(?<!<)<\/?(?:p|br|div|span|b|strong|i|em|u|s|strike|ul|ol|li|h[1-6]|blockquote|pre|code|hr|a|table)(?:\s[^<>]*)?\/?>(?!>)/i;

export const isRichHtml = (value: string): boolean => FORMAT_TAG.test(value);

const escapeHtml = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** HTML tal cual; texto plano, un párrafo por línea. */
export function toRichHtml(value: string): string {
  if (!value.trim()) return "";
  if (isRichHtml(value)) return value;
  return value
    .split(/\r?\n/)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
}

const SAFE_PROTOCOL = /^(https?:|mailto:|tel:)/i;
/** `javascript:` sí; `localhost:3000`, que es un puerto, no. */
const HAS_PROTOCOL = /^[a-z][a-z0-9+.-]*:(?!\d)/i;
const EMAIL = /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/;

/** Lo que alguien escribe como enlace («barberia.com», un correo) hecho dirección, o `null` si no sirve. */
export function normalizeLink(input: string): string | null {
  const value = input.trim();
  if (!value || /\s/.test(value)) return null;
  if (EMAIL.test(value)) return `mailto:${value}`;
  if (SAFE_PROTOCOL.test(value)) return URL.canParse(value) ? value : null;
  if (HAS_PROTOCOL.test(value)) return null;
  const url = `https://${value}`;
  return URL.canParse(url) && new URL(url).hostname.includes(".") ? url : null;
}

/** Cambia los códigos `<<nombre>>` por su valor, estén en texto plano o ya escapados dentro del HTML. */
export function fillCodes(text: string, values: Readonly<Record<string, string>>): string {
  const isHtml = isRichHtml(text);
  return Object.entries(values).reduce(
    (current, [code, value]) => current.replaceAll(`<<${code}>>`, value).replaceAll(`&lt;&lt;${code}&gt;&gt;`, isHtml ? escapeHtml(value) : value),
    text
  );
}
