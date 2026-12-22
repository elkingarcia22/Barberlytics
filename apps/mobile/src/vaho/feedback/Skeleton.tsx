import * as React from "react";
import { View, type DimensionValue } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";

import { cn } from "~/vaho/utils";

/**
 * Skeleton: la forma de lo que viene mientras carga. Late despacio (opacidad, en el hilo de la UI);
 * con «Reducir movimiento» se queda quieto. El lector no lo lee: la pantalla anuncia «Cargando».
 */
export interface SkeletonProps {
  width?: DimensionValue;
  /** En puntos; `"100%"` llena lo que haya alrededor. */
  height?: number | "100%";
  /** Redondo, para el lugar de un avatar. */
  circle?: boolean;
  className?: string;
}

const PULSE_MS = 900;

export function Skeleton({ width = "100%", height = 14, circle = false, className }: SkeletonProps) {
  const reduced = useReducedMotion();
  const opacity = useSharedValue(1);
  React.useEffect(() => {
    if (reduced) return;
    opacity.value = withRepeat(withTiming(0.45, { duration: PULSE_MS, easing: Easing.inOut(Easing.quad) }), -1, true);
  }, [opacity, reduced]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[{ width: circle ? height : width, height }, style]}
    >
      {/* Animated.View no recibe clases de NativeWind: el color va en una View por dentro. */}
      <View className={cn("flex-1 bg-text-primary/10", circle ? "rounded-full" : "rounded-md", className)} />
    </Animated.View>
  );
}

/** Una fila de lista mientras carga: avatar + dos líneas. */
export function SkeletonRow() {
  return (
    <View className="flex-row items-center gap-3 py-3">
      <Skeleton circle height={40} />
      <View className="flex-1 gap-2">
        <Skeleton width="60%" />
        <Skeleton width="35%" height={12} />
      </View>
    </View>
  );
}
