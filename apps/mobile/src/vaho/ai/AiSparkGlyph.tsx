import { useFontScale } from "~/vaho/typography";

import { ClipperOrb } from "./ClipperOrb";

export interface AiSparkGlyphProps {
  /** Lado en puntos: 42 en el panel, 18 en una línea. */
  size?: number;
  /** Crece con la letra del sistema, para ir en una línea de texto. */
  scaled?: boolean;
  /** Fuera de la vista se apaga, para no gastar batería. */
  live?: boolean;
}

const MAX_GROWTH = 1.5;

/** AiSparkGlyph: la IA trabajando, el orbe pensando en dos tamaños (ola H). El texto va al lado. */
export function AiSparkGlyph({ size = 42, scaled = false, live = true }: AiSparkGlyphProps) {
  const scale = useFontScale();
  return <ClipperOrb size={scaled ? Math.round(size * Math.min(MAX_GROWTH, Math.max(1, scale))) : size} state="thinking" live={live} />;
}
