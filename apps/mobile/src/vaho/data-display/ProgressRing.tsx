import * as React from "react";
import { View } from "react-native";
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Circle, type CircleProps } from "react-native-svg";

import { useVahoTheme } from "~/vaho/theme";

export type ProgressRingColor = "primary" | "success" | "warning" | "destructive";
export type ProgressRingSize = "sm" | "md" | "lg";

const SIZES: Record<ProgressRingSize, { box: number; stroke: number }> = {
  sm: { box: 32, stroke: 3 },
  md: { box: 44, stroke: 4 },
  lg: { box: 64, stroke: 5 },
};
const PENDING_OPACITY = 0.35;
/** Dar la vuelta recorre más que llenar una barra: dura un poco más que `slow`. */
const DRAW_SHARE = 1.4;

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface ProgressRingProps {
  value: number;
  max?: number;
  pending?: number;
  color?: ProgressRingColor;
  size?: ProgressRingSize;
  label?: string;
  children?: React.ReactNode;
}

/** Un tramo que se llena desde arriba al entrar y, si cambia, va de lo que medía a lo que mide. */
function RingArc({ length, circumference, ...circle }: CircleProps & { length: number; circumference: number }) {
  const { theme } = useVahoTheme();
  const reduced = useReducedMotion();
  const shown = useSharedValue(reduced ? length : 0);
  const duration = theme.duration.slow * DRAW_SHARE;
  React.useEffect(() => {
    shown.set(reduced ? length : withTiming(length, { duration, easing: Easing.out(Easing.cubic) }));
  }, [shown, length, reduced, duration]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: circumference - shown.get() }));
  return <AnimatedCircle {...circle} strokeLinecap="round" strokeDasharray={[circumference, circumference]} animatedProps={animatedProps} />;
}

/** ProgressRing: el mismo anillo que la web, en SVG nativo. Se llena al entrar y sigue al valor. `pending` pinta tenue lo que viene. */
export function ProgressRing({ value, max = 100, pending = 0, color = "primary", size = "md", label, children }: ProgressRingProps) {
  const { theme } = useVahoTheme();
  const { box, stroke } = SIZES[size];
  const safeMax = max > 0 ? max : 1;
  const done = Math.max(0, Math.min(value, safeMax));
  const reach = Math.max(done, Math.min(done + Math.max(0, pending), safeMax));
  const radius = (box - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const lengthOf = (n: number) => (n / safeMax) * circumference;
  const tint = theme.colors[color];
  const circle = { cx: box / 2, cy: box / 2, r: radius, fill: "none", strokeWidth: stroke } as const;
  return (
    <View
      role="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: safeMax, now: done }}
      style={{ width: box, height: box }}
      className="items-center justify-center"
    >
      <Svg width={box} height={box} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle {...circle} stroke={theme.colors.border} />
        {reach > done ? <RingArc {...circle} stroke={tint} strokeOpacity={PENDING_OPACITY} length={lengthOf(reach)} circumference={circumference} /> : null}
        {done > 0 ? <RingArc {...circle} stroke={tint} length={lengthOf(done)} circumference={circumference} /> : null}
      </Svg>
      {children}
    </View>
  );
}
