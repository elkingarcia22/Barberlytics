import { mix } from "@/themes/color";
import type { ResolvedMode } from "@/themes/buildTokens";

/**
 * Los rellenos suaves (`bg-muted`, `bg-secondary`, `bg-surface-muted`, `bg-tab-track`). En la web viven dentro de tarjetas y basta
 * un matiz; en el teléfono casi todo se apoya directo en el fondo de la pantalla, y ahí el `--muted` de
 * los temas es el mismo color (contraste de 1,01 a 1,07): no se veían la pista del progreso, las
 * iniciales del avatar, el botón secundario ni el pulsado. Se mezcla el texto con la superficie que
 * toca hasta que el relleno se nota sobre el fondo y sobre la tarjeta.
 */
const STRENGTH: Record<ResolvedMode, number> = { light: 0.07, dark: 0.09 };

const FILLS = ["muted", "secondary", "surfaceMuted", "tabTrack"] as const;

interface FillSource {
  background: string;
  card: string;
  textPrimary: string;
}

/** Los cuatro rellenos del tema, ya visibles sobre el fondo y sobre la tarjeta. */
export function fillsFor(colors: FillSource, mode: ResolvedMode): Record<(typeof FILLS)[number], string> {
  // En claro el fondo es lo más oscuro de los dos; en oscuro, la tarjeta es la más clara.
  const base = mode === "dark" ? colors.card : colors.background;
  const fill = mix(base, colors.textPrimary, STRENGTH[mode]);
  return { muted: fill, secondary: fill, surfaceMuted: fill, tabTrack: fill };
}
