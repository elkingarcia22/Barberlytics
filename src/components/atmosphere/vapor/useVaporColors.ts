import * as React from "react";
import { useTheme } from "@/themes";

type Rgb = [number, number, number];

export interface VaporColors {
  /** El gradiente de marca de punta a punta. */
  from: Rgb;
  via: Rgb;
  to: Rgb;
  /** El fondo de la app, sobre el que se disuelve el vapor. */
  base: Rgb;
  ink: Rgb;
  isDark: boolean;
}

const TOKENS = {
  from: "--color-brand-gradient-from",
  via: "--color-brand-gradient-via",
  to: "--color-brand-gradient-to",
  base: "--color-bg-app",
  ink: "--color-text-primary",
} as const;

const NEUTRAL: Rgb = [0.5, 0.5, 0.5];

/**
 * Un token de color resuelto a [r, g, b] en 0–1. Lo resuelve el propio navegador pintándolo en
 * un elemento de prueba, así vale cualquier formato en el que el tema lo escriba.
 */
function resolve(probe: HTMLElement, token: string): Rgb {
  probe.style.color = `var(${token})`;
  const channels = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number);
  if (!channels || channels.length < 3) return NEUTRAL;
  return [channels[0] / 255, channels[1] / 255, channels[2] / 255];
}

function read(isDark: boolean): VaporColors {
  if (typeof document === "undefined") return { from: NEUTRAL, via: NEUTRAL, to: NEUTRAL, base: NEUTRAL, ink: NEUTRAL, isDark };
  const probe = document.createElement("span");
  probe.style.display = "none";
  document.body.appendChild(probe);
  const colors = {
    from: resolve(probe, TOKENS.from),
    via: resolve(probe, TOKENS.via),
    to: resolve(probe, TOKENS.to),
    base: resolve(probe, TOKENS.base),
    ink: resolve(probe, TOKENS.ink),
    isDark,
  };
  probe.remove();
  return colors;
}

/** Los colores del tema para el shader; se vuelven a leer al cambiar de tema o de modo. */
export function useVaporColors(): VaporColors {
  const { tokens, resolvedMode } = useTheme();
  const [colors, setColors] = React.useState<VaporColors>(() => read(resolvedMode === "dark"));
  React.useEffect(() => {
    // Un cuadro de espera: el ThemeProvider escribe las variables en un efecto propio.
    const id = requestAnimationFrame(() => setColors(read(resolvedMode === "dark")));
    return () => cancelAnimationFrame(id);
  }, [tokens, resolvedMode]);
  return colors;
}
