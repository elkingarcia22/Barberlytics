import * as React from "react";
import { AccessibilityInfo, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";

import { BarberlyticsLogo } from "~/vaho/primitives/BarberlyticsLogo";
import { Spinner } from "~/vaho/primitives/Spinner";

import { DECORATIVE } from "./Backdrop";

/**
 * LogoMotion: la flecha de Barberlytics latiendo mientras se comprueba el código de entrada (ola J).
 * Solo ahí: el arranque es una imagen quieta y las demás cargas llevan su esqueleto. Con «Reducir
 * movimiento», el logo quieto y el indicador del sistema.
 */
export interface LogoMotionProps {
  height?: number;
  /** Con `false` late una vez y se queda quieto. */
  loop?: boolean;
  /** Qué se está esperando. El lector lo anuncia; sin él, la pieza es decorativa. */
  label?: string;
}

const BEAT = [1.16, 0.97, 1.09, 1] as const;
const STEP_MS = 250;
const REST_MS = 900;

export function LogoMotion({ height = 56, loop = true, label }: LogoMotionProps) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  React.useEffect(() => {
    if (reduced) return;
    const beat = BEAT.map((to) => withTiming(to, { duration: STEP_MS, easing: Easing.inOut(Easing.quad) }));
    const once = withSequence(...beat);
    scale.set(loop ? withRepeat(withSequence(...beat, withDelay(REST_MS, withTiming(1, { duration: 0 }))), -1) : once);
    return () => {
      cancelAnimation(scale);
      scale.set(1);
    };
  }, [reduced, loop, scale]);
  React.useEffect(() => {
    if (label) AccessibilityInfo.announceForAccessibility(label);
  }, [label]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const reader = label ? ({ accessible: true, accessibilityRole: "progressbar", accessibilityLabel: label } as const) : DECORATIVE;
  return (
    <View {...reader} testID="logo-motion" className="items-center gap-4">
      <Animated.View style={style}>
        <BarberlyticsLogo variant="mark" height={height} title="" />
      </Animated.View>
      {reduced && loop ? <Spinner label={label} /> : null}
    </View>
  );
}
