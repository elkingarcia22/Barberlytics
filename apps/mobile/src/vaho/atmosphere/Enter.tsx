import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { useVahoTheme } from "~/vaho/theme";

/**
 * Enter: un bloque de portada que sube y aparece al abrir la pantalla (ola J). Anima una vez, al
 * montarse: volver atrás no la repite, porque la pantalla sigue montada debajo. Hasta cinco bloques, de
 * 40 en 40 ms; nunca las filas de una lista, que se reciclan. Con «Reducir movimiento», sale quieto.
 */
export interface EnterProps {
  /** Retardo del escalonado, en milisegundos. */
  delay?: number;
  /** Cuánto sube, en puntos. */
  distance?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

const ENTER_MS = 300;

export function Enter({ delay = 0, distance = 14, style, children }: EnterProps) {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const [outExpo] = React.useState(() => Easing.bezier(...theme.easing.outExpo));
  const progress = useSharedValue(reduced ? 1 : 0);
  // Sin `entering`: en el navegador borra su animación con un temporizador, y una pestaña que tarda en pintar
  // deja el bloque oculto para siempre. Un valor animado espera al primer cuadro.
  React.useEffect(() => {
    progress.value = reduced ? 1 : withDelay(delay, withTiming(1, { duration: ENTER_MS, easing: outExpo }));
  }, [progress, reduced, delay, outExpo]);
  const entering = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ translateY: (1 - progress.value) * distance }] }));
  return <Animated.View style={[style, entering]}>{children}</Animated.View>;
}
