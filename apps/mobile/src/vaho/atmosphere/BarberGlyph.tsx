import * as React from "react";
import type { DimensionValue } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { BARBER_GLYPHS, type BarberGlyphKind } from "@/components/atmosphere/barberGlyphPaths";
import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

import { DECORATIVE } from "./Backdrop";

/**
 * BarberGlyph: un peine o una navaja muy tenue detrás de un vacío grande o del inicio de sesión (ola J).
 * Uno por pantalla. La posición la pone el padre.
 */
export interface BarberGlyphProps {
  /** `comb` es el peine; `razor`, la navaja abierta. */
  kind: BarberGlyphKind;
  width?: DimensionValue;
  /** Grados de inclinación en reposo. */
  rotate?: number;
  /** Flota despacio (14 s). Con «Reducir movimiento» se queda quieto. */
  floating?: boolean;
  opacity?: number;
}

const HALF_FLOAT_MS = 7000;
const FLOAT_Y = -14;
const FLOAT_DEG = 1.5;

export function BarberGlyph({ kind, width = "80%", rotate = 0, floating = false, opacity = 0.06 }: BarberGlyphProps) {
  const { theme } = useVahoTheme();
  const reduceMotion = useReducedMotion();
  const moving = floating && !reduceMotion;
  const float = useSharedValue(0);
  React.useEffect(() => {
    if (!moving) {
      float.set(0);
      return;
    }
    float.set(withRepeat(withTiming(1, { duration: HALF_FLOAT_MS, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => cancelAnimation(float);
  }, [moving, float]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: float.get() * FLOAT_Y }, { rotate: `${rotate + float.get() * FLOAT_DEG}deg` }] }));
  const glyph = BARBER_GLYPHS[kind];
  return (
    <Animated.View {...DECORATIVE} testID="barber-glyph" style={[{ width, aspectRatio: glyph.width / glyph.height, opacity }, style]}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${glyph.width} ${glyph.height}`} {...svgA11y()}>
        {glyph.strokes.map(({ d, strokeWidth, dash }) => (
          <Path key={d} d={d} fill="none" stroke={theme.colors.foreground} strokeWidth={strokeWidth ?? glyph.strokeWidth} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />
        ))}
      </Svg>
    </Animated.View>
  );
}
