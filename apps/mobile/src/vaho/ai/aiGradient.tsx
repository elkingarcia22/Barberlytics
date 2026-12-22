import * as React from "react";
import { LinearGradient, Stop } from "react-native-svg";

import { useVahoTheme } from "~/vaho/theme";

/** El degradado de IA para un `<Svg>`: `gradient` va dentro de `<Defs>` y `fill` lo pinta. */
export function useAiGradient(): { id: string; gradient: React.ReactElement; fill: string } {
  const { theme } = useVahoTheme();
  const id = `ai-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { aiStop1, aiStop2, aiStop3, aiStop5 } = theme.colors;
  const gradient = (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <Stop offset="0" stopColor={aiStop1} />
      <Stop offset="0.4" stopColor={aiStop2} />
      <Stop offset="0.75" stopColor={aiStop3} />
      <Stop offset="1" stopColor={aiStop5} />
    </LinearGradient>
  );
  return { id, gradient, fill: `url(#${id})` };
}
