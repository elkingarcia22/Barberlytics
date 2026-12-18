/**
 * El trazo de Vaho, la marca del sistema de diseño: una V monolínea cuyos brazos acaban en una
 * voluta corta, el vaho reducido a un gesto. Lienzo de 64 × 64. Es la fuente única: la usan el
 * componente `VahoLogo` y las descargas en SVG.
 */
export const VAHO_VIEWBOX = "0 0 64 64";
export const VAHO_PATH = "M15 6 C18 11, 12 14, 15 20 L32 53 L49 20 C52 14, 46 11, 49 6";
export const VAHO_STROKE = 6.5;

/** Las tres tintas del degradado: de la más honda (vértice) a la más clara (voluta). */
export const VAHO_STOPS = [
  { offset: 0, color: "var(--color-brand-gradient-to)", opacity: 1 },
  { offset: 0.45, color: "var(--color-brand-gradient-via)", opacity: 1 },
  { offset: 1, color: "var(--color-brand-gradient-from)", opacity: 0 },
] as const;

/** El isotipo como archivo: con colores fijos (los del tema activo) o en una sola tinta. */
export function vahoSvg(colors: { from: string; via: string; to: string } | { mono: string }): string {
  const stops =
    "mono" in colors
      ? `<stop offset="0" stop-color="${colors.mono}"/><stop offset="0.45" stop-color="${colors.mono}"/><stop offset="1" stop-color="${colors.mono}" stop-opacity="0"/>`
      : `<stop offset="0" stop-color="${colors.to}"/><stop offset="0.45" stop-color="${colors.via}"/><stop offset="1" stop-color="${colors.from}" stop-opacity="0"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VAHO_VIEWBOX}" width="512" height="512"><defs><linearGradient id="v" x1="0" y1="54" x2="0" y2="4" gradientUnits="userSpaceOnUse">${stops}</linearGradient></defs><path d="${VAHO_PATH}" fill="none" stroke="url(#v)" stroke-width="${VAHO_STROKE}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/** El lema que acompaña al logotipo: el mismo en el menú y en la portada. */
export const VAHO_TAGLINE = "Sistema de diseño · v0.1";
