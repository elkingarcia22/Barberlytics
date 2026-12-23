import * as React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from "react-native-reanimated";

import { useVahoTheme } from "~/vaho/theme";

/** Dibujar una línea o llenar un anillo recorre más que crecer una barra: dura un poco más. */
const DRAW_SHARE = 1.4;
/** Lo que espera cada fila de una cascada, en ms. Con diez filas, la última acaba antes de 700. */
const CASCADE_STEP = 35;
/** Aire alrededor de lo que se descubre, para no cortar trazos ni puntos en la orilla. */
const WIPE_AIR = 8;

export interface ChartPlayOptions {
  /** Los datos en un texto: cuando cambia, la entrada se repite. */
  playKey?: string;
  /** `draw`: líneas y anillos. `cascade`: una fila de varias. */
  pace?: "grow" | "draw" | "cascade";
  /** Su lugar en la cascada. */
  order?: number;
}

/** De 0 a 1 al montarse y cada vez que cambian los datos, en el hilo de la interfaz. Con «Reducir movimiento», siempre 1. */
export function useChartEntrance({ playKey, pace = "grow", order = 0 }: ChartPlayOptions = {}): SharedValue<number> {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const progress = useSharedValue(reduced ? 1 : 0);
  const [x1, y1, x2, y2] = theme.easing.outExpo;
  const duration = pace === "draw" ? theme.duration.slow * DRAW_SHARE : pace === "cascade" ? theme.duration.normal : theme.duration.slow;
  // Una línea se tiene que ver avanzar: con la curva del sistema casi todo pasa en el primer instante.
  const isDrawn = pace === "draw";
  React.useLayoutEffect(() => {
    if (reduced) {
      progress.set(1);
      return;
    }
    const easing = isDrawn ? Easing.out(Easing.cubic) : Easing.bezier(x1, y1, x2, y2);
    progress.set(0);
    progress.set(withDelay(order * CASCADE_STEP, withTiming(1, { duration, easing })));
  }, [progress, reduced, duration, isDrawn, order, x1, y1, x2, y2, playKey]);
  return progress;
}

export interface ChartEntranceProps extends Pick<ChartPlayOptions, "playKey" | "order"> {
  /** `grow`: las barras de pie crecen desde la base. `growX`: las acostadas, desde la izquierda. `fade`: aparece, en cascada con `order`. */
  kind?: "grow" | "growX" | "fade";
  /** Dónde está la base de `grow`, de 0 (arriba) a 1 (abajo). */
  origin?: number;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/** La entrada de una gráfica: al montarse y al cambiar `playKey`, y quieta con «Reducir movimiento». */
export function ChartEntrance({ kind = "fade", origin = 1, playKey, order, style, children }: ChartEntranceProps) {
  const progress = useChartEntrance({ playKey, order, pace: kind === "fade" ? "cascade" : "grow" });
  const animated = useAnimatedStyle(() => {
    if (kind === "grow") return { transform: [{ scaleY: progress.get() }] };
    if (kind === "growX") return { transform: [{ scaleX: progress.get() }] };
    return { opacity: progress.get() };
  });
  const base: ViewStyle | null = kind === "grow" ? { transformOrigin: ["50%", `${origin * 100}%`, 0] } : kind === "growX" ? { transformOrigin: ["0%", "50%", 0] } : null;
  return <Animated.View style={[style, base, animated]}>{children}</Animated.View>;
}

export interface ChartWipeProps {
  width: number;
  height: number;
  playKey?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

/** Una línea que se dibuja de izquierda a derecha: la ventana avanza y el dibujo se queda en su sitio. Vale para áreas y para líneas con cortes. */
export function ChartWipe({ width, height, playKey, style, children }: ChartWipeProps) {
  const progress = useChartEntrance({ playKey, pace: "draw" });
  const full = width + WIPE_AIR * 2;
  const frame = useAnimatedStyle(() => ({ transform: [{ translateX: (progress.get() - 1) * full }] }));
  const still = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - progress.get()) * full }] }));
  return (
    <View style={[style, { width, height }]} pointerEvents="none">
      <Animated.View style={[{ position: "absolute", left: -WIPE_AIR, top: -WIPE_AIR, width: full, height: height + WIPE_AIR * 2, overflow: "hidden" }, frame]}>
        <Animated.View style={[{ position: "absolute", left: WIPE_AIR, top: WIPE_AIR, width, height }, still]}>{children}</Animated.View>
      </Animated.View>
    </View>
  );
}
