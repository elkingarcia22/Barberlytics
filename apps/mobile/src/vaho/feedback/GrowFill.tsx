import * as React from "react";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";

import { useVahoTheme } from "~/vaho/theme";

/** El relleno de una barra acostada: entra creciendo y, si cambia, va de lo que medía a lo que mide. Quieto con «Reducir movimiento». */
export function GrowFill({ share, color }: { /** De 0 a 1. */ share: number; color: string }) {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const shown = useSharedValue(reduced ? share : 0);
  const [x1, y1, x2, y2] = theme.easing.outExpo;
  const duration = theme.duration.slow;
  React.useEffect(() => {
    shown.set(reduced ? share : withTiming(share, { duration, easing: Easing.bezier(x1, y1, x2, y2) }));
  }, [shown, share, reduced, duration, x1, y1, x2, y2]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scaleX: share > 0 ? shown.get() / share : 0 }] }));
  return <Animated.View style={[{ height: "100%", width: `${share * 100}%`, borderRadius: theme.radius.full, backgroundColor: color, transformOrigin: ["0%", "50%", 0] }, animated]} />;
}
