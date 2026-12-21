import * as React from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useVahoTheme } from "~/vaho/theme";

/** ProgressRing: el mismo anillo que la web, en SVG nativo. `pending` pinta tenue lo que viene. */
export type ProgressRingColor = "primary" | "success" | "warning" | "destructive";
export type ProgressRingSize = "sm" | "md" | "lg";

const SIZES: Record<ProgressRingSize, { box: number; stroke: number }> = {
  sm: { box: 32, stroke: 3 },
  md: { box: 44, stroke: 4 },
  lg: { box: 64, stroke: 5 },
};
const PENDING_OPACITY = 0.35;

export interface ProgressRingProps {
  value: number;
  max?: number;
  pending?: number;
  color?: ProgressRingColor;
  size?: ProgressRingSize;
  label?: string;
  children?: React.ReactNode;
}

export function ProgressRing({ value, max = 100, pending = 0, color = "primary", size = "md", label, children }: ProgressRingProps) {
  const { theme } = useVahoTheme();
  const { box, stroke } = SIZES[size];
  const safeMax = max > 0 ? max : 1;
  const done = Math.max(0, Math.min(value, safeMax));
  const reach = Math.max(done, Math.min(done + Math.max(0, pending), safeMax));
  const radius = (box - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (n: number) => `${(n / safeMax) * circumference} ${circumference}`;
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
        {reach > done ? <Circle {...circle} stroke={tint} strokeOpacity={PENDING_OPACITY} strokeLinecap="round" strokeDasharray={dash(reach)} /> : null}
        {done > 0 ? <Circle {...circle} stroke={tint} strokeLinecap="round" strokeDasharray={dash(done)} /> : null}
      </Svg>
      {children}
    </View>
  );
}
