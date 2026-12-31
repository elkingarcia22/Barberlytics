/**
 * Una descripción es una línea: la que va bajo un título se corta con «…» desde 1024 px y se lee entera en el
 * tooltip global (`TruncationTooltip`). Busca las que se pintan sin corte. No es un analizador: mira la etiqueta
 * que envuelve `{description}`, `{algo.description}` o `{t("….description")}`.
 */
const DESCRIPTION = /<((?:p|span|div|Text|\w*Description))\b((?:[^<>{}]|\{[^{}]*\})*)>\s*\{(?:\w+\.)?description\}|<((?:p|span|div|Text|\w*Description))\b((?:[^<>{}]|\{[^{}]*\})*)>\s*\{t\("[\w.-]*[dD]escription"/g;
/** `max-lg:whitespace-normal`: la fila que la contiene ya corta; esto solo la suelta en el teléfono. */
const ONE_LINE = /\btruncate\b|line-clamp-1\b|\bsr-only\b|max-lg:whitespace-normal/;

/** Las descripciones sin corte de un archivo: `{ line }`. */
export function longDescriptions(text) {
  return [...text.matchAll(DESCRIPTION)].filter((m) => !ONE_LINE.test(m[2] ?? m[4] ?? "")).map((m) => ({ line: text.slice(0, m.index).split("\n").length }));
}
