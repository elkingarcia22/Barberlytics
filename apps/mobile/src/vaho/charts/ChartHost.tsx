import * as React from "react";

import { stepIndex } from "./ChartReader";

/** Un punto ya escrito: «Mié», «$ 780.000». */
export interface ChartPoint {
  label: string;
  text: string;
}

export interface ChartHostValue {
  active: number | null;
  setActive: (index: number | null) => void;
  /** La gráfica le cuenta a su tarjeta qué puntos tiene. */
  publish: (points: readonly ChartPoint[]) => void;
}

/** La tarjeta que escribe el dato de su gráfica pequeña. Sin ella, o si la tarjeta se abre al tocarla, es `null`. */
export const ChartHostContext = React.createContext<ChartHostValue | null>(null);

const NO_POINTS: readonly ChartPoint[] = [];

/** Lo que necesita una tarjeta para leer su gráfica pequeña: el punto marcado y, con el lector, recorrerlos como un control de volumen. */
export function useChartHost(enabled: boolean) {
  const [active, setActive] = React.useState<number | null>(null);
  const [points, publish] = React.useState<readonly ChartPoint[]>(NO_POINTS);
  const host = React.useMemo<ChartHostValue | null>(() => (enabled ? { active, setActive, publish } : null), [enabled, active]);
  // Al cambiar de periodo puede haber menos puntos que antes.
  const point = enabled && active !== null ? (points[active] ?? null) : null;
  const reader =
    enabled && points.length > 0
      ? {
          accessibilityRole: "adjustable" as const,
          accessibilityValue: point ? { text: `${point.label}, ${point.text}` } : undefined,
          accessibilityActions: [{ name: "increment", label: "Siguiente" }, { name: "decrement", label: "Anterior" }],
          onAccessibilityAction: ({ nativeEvent }: { nativeEvent: { actionName: string } }) => setActive((current) => stepIndex(current, nativeEvent.actionName === "decrement" ? -1 : 1, points.length)),
        }
      : null;
  return { host, point, reader };
}
