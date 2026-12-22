import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { useVahoTheme } from "~/vaho/theme";

export interface ChartEntranceProps {
  /** `grow`: las barras crecen desde la base. `fade`: lo demás aparece. */
  kind?: "grow" | "fade";
  /** Dónde está la base, de 0 (arriba) a 1 (abajo). */
  origin?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/** La entrada de una gráfica: una sola vez, en el hilo de la interfaz, y quieta con «Reducir movimiento». */
export function ChartEntrance({ kind = "fade", origin = 1, style, children }: ChartEntranceProps) {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  const [x1, y1, x2, y2] = theme.easing.outExpo;
  const duration = theme.duration.slow;
  React.useEffect(() => {
    progress.value = withTiming(1, { duration: reduced ? 0 : duration, easing: Easing.bezier(x1, y1, x2, y2) });
  }, [progress, reduced, duration, x1, y1, x2, y2]);
  const animated = useAnimatedStyle(() => (kind === "grow" ? { transform: [{ scaleY: progress.value }] } : { opacity: progress.value }));
  return <Animated.View style={[style, kind === "grow" ? { transformOrigin: ["50%", `${origin * 100}%`, 0] } : null, animated]}>{children}</Animated.View>;
}
