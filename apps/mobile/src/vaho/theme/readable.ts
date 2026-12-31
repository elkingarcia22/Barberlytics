import type { ResolvedMode } from "@/themes/buildTokens";
import { contrastRatio, mix, shiftLightness } from "@/themes/color";

/** WCAG 2.2 AA: texto normal, y lo que no es texto pero hay que ver (el borde de un campo o de una casilla). */
export const TEXT_CONTRAST = 4.5;
export const SHAPE_CONTRAST = 3;

/** Aclara u oscurece un color, sin cambiarle el tono, hasta que se lee sobre todos esos fondos. */
export function readableOn(color: string, backgrounds: readonly string[], min: number, step: 1 | -1): string {
  const reads = (candidate: string) => backgrounds.every((background) => contrastRatio(candidate, background) >= min);
  let next = color;
  for (let points = 1; points <= 100 && !reads(next); points += 1) next = shiftLightness(color, step * points);
  return next;
}

interface ReadableSource {
  background: string;
  card: string;
  muted: string;
  primary: string;
  textMuted: string;
  cautionText: string;
  statusCaution: string;
  destructive: string;
  destructiveForeground: string;
  success: string;
  successForeground: string;
  borderStrong: string;
  input: string;
}

export interface ReadableColors {
  /** La marca como letra o icono. `primary` es para rellenos: en varios temas no se lee como texto. */
  primaryText: string;
  textMuted: string;
  cautionText: string;
  destructive: string;
  success: string;
  borderStrong: string;
  input: string;
}

/**
 * Los colores que en el teléfono no llegaban al contraste mínimo. La web los usa casi siempre dentro de una
 * tarjeta y con puntero; aquí van sobre el fondo, sobre `muted` y a la luz de la calle. Solo se mueve lo que
 * no llega, y lo justo: los tokens de la web no cambian.
 */
export function readableColors(colors: ReadableSource, mode: ResolvedMode): ReadableColors {
  // En claro el texto se oscurece; en oscuro se aclara.
  const step = mode === "dark" ? 1 : -1;
  const surfaces = [colors.background, colors.card];
  const everywhere = [...surfaces, colors.muted];
  const tinted = (tint: string, strength: number) => surfaces.map((surface) => mix(surface, tint, strength));
  return {
    primaryText: readableOn(colors.primary, [...everywhere, ...tinted(colors.primary, 0.1)], TEXT_CONTRAST, step),
    textMuted: readableOn(colors.textMuted, everywhere, TEXT_CONTRAST, step),
    cautionText: readableOn(colors.cautionText, [...surfaces, ...tinted(colors.statusCaution, 0.15)], TEXT_CONTRAST, step),
    // Los rellenos con letra blanca encima se oscurecen en los dos modos.
    destructive: readableOn(colors.destructive, [colors.destructiveForeground], TEXT_CONTRAST, -1),
    success: readableOn(colors.success, [colors.successForeground], TEXT_CONTRAST, -1),
    borderStrong: readableOn(colors.borderStrong, surfaces, SHAPE_CONTRAST, step),
    input: readableOn(colors.input, surfaces, SHAPE_CONTRAST, step),
  };
}
