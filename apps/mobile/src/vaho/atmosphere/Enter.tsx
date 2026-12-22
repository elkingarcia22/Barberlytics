import * as React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { Easing, Keyframe, ReduceMotion, useReducedMotion } from "react-native-reanimated";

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
  // `FadeInUp` baja desde arriba. Aquí se sube, como en la web.
  const [entering] = React.useState(() =>
    new Keyframe({
      from: { opacity: 0, transform: [{ translateY: distance }] },
      to: { opacity: 1, transform: [{ translateY: 0 }], easing: Easing.bezier(...theme.easing.outExpo) },
    })
      .duration(ENTER_MS)
      .delay(delay)
      .reduceMotion(ReduceMotion.System),
  );
  return (
    <Animated.View entering={reduced ? undefined : entering} style={style}>
      {children}
    </Animated.View>
  );
}
