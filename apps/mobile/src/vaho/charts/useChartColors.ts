import * as React from "react";

import { goldRamp, HEAT_STEPS, mixHex } from "@/components/charts/chartMath";
import type { ChartTone } from "@/lib/charts/spec";
import { useVahoTheme } from "~/vaho/theme";

export interface ChartColors {
  tones: Readonly<Record<ChartTone, string>>;
  gold: readonly string[];
  /** De poco a mucho en un solo matiz, para el mapa de calor. */
  heat: readonly string[];
  surface: string;
  grid: string;
  text: string;
  muted: string;
  /** El color de un tono o, sin él, el paso de la escala dorada que toca por posición. */
  forTone: (tone: ChartTone | undefined, index: number) => string;
}

/** Los colores de las gráficas ya resueltos del tema: SVG en el teléfono no entiende variables ni `color-mix`. */
export function useChartColors(): ChartColors {
  const { theme } = useVahoTheme();
  return React.useMemo(() => {
    const { brand, positive, statusWarning, negative, textSecondary, surface, border, textPrimary, textMuted } = theme.colors;
    const tones = { brand, positive, warning: statusWarning, negative, neutral: textSecondary };
    const gold = goldRamp(brand, surface);
    return {
      tones,
      gold,
      heat: HEAT_STEPS.map((step) => mixHex(brand, surface, step)),
      surface,
      grid: border,
      text: textPrimary,
      muted: textMuted,
      forTone: (tone, index) => (tone ? tones[tone] : gold[index % gold.length]),
    };
  }, [theme]);
}
