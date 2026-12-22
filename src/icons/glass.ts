import type { GlassTone } from "./iconTypes";

/**
 * El dibujo de GlassIcon en números: lo leen la web y la app, que lo pinta con react-native-svg.
 * El tono `brand` va en variables CSS; la app lo saca de su tema.
 */

/** Lado del lienzo interno: todas las medidas de abajo están en estas unidades. */
export const CANVAS = 64;
/** Centro y radio del squircle principal. */
export const MAIN = { cx: 32, cy: 33, r: 22, rotate: -6 };
/** Blob de cristal secundario, más pequeño y claro, desplazado arriba a la derecha. */
export const BLOB = { cx: 41, cy: 23, r: 15, rotate: 14, opacity: 0.7, blur: 2.4 };
/** Lado al que se escala el glifo de 24 unidades de Hugeicons. */
export const GLYPH_SIZE = 26;
/** Grosor del trazo del glifo en unidades del icono (24). */
export const GLYPH_STROKE = 1.75;
/** Alpha de la sombra que separa el glifo blanco del cristal. */
export const GLYPH_SHADOW_ALPHA = 0.25;
/** Factor de las curvas del squircle: 0.5523 sería un círculo, 1 un cuadrado redondeado. */
const SQUIRCLE_TENSION = 0.9;

export type GlassGradient = { from: string; via: string; to: string };

/** Pares de gradiente fijos (claro arriba-izquierda → saturado abajo-derecha). */
export const TONE_GRADIENTS: Record<GlassTone, GlassGradient> = {
  violet: { from: "#C4B5FD", via: "#8B5CF6", to: "#6D28D9" },
  blue: { from: "#93C5FD", via: "#3B82F6", to: "#1D4ED8" },
  green: { from: "#86EFAC", via: "#22C55E", to: "#15803D" },
  orange: { from: "#FDBA74", via: "#F97316", to: "#C2410C" },
  rose: { from: "#FDA4AF", via: "#F43F5E", to: "#BE123C" },
  amber: { from: "#FDE68A", via: "#F59E0B", to: "#B45309" },
  teal: { from: "#5EEAD4", via: "#14B8A6", to: "#0F766E" },
  brand: {
    from: "var(--color-brand-gradient-from)",
    via: "var(--color-brand-gradient-via)",
    to: "var(--color-brand-gradient-to)",
  },
};

/**
 * Traza un squircle (cuadrado de esquinas continuas) centrado en (cx, cy).
 * Cuatro curvas cúbicas cuyos puntos de control se acercan a las esquinas según `tension`.
 */
export function squirclePath(cx: number, cy: number, r: number, tension = SQUIRCLE_TENSION): string {
  const c = r * tension;
  return [
    `M ${cx} ${cy - r}`,
    `C ${cx + c} ${cy - r} ${cx + r} ${cy - c} ${cx + r} ${cy}`,
    `C ${cx + r} ${cy + c} ${cx + c} ${cy + r} ${cx} ${cy + r}`,
    `C ${cx - c} ${cy + r} ${cx - r} ${cy + c} ${cx - r} ${cy}`,
    `C ${cx - r} ${cy - c} ${cx - c} ${cy - r} ${cx} ${cy - r}`,
    "Z",
  ].join(" ");
}
