import * as React from "react";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

import { Backdrop, FILL, useGradientId } from "./Backdrop";
import { Glow } from "./Glow";
import { usePlainBackdrop } from "./usePlainBackdrop";

/**
 * Vapor: el humo de colores de marca de la portada (ola J). Nubes de degradado en SVG que derivan despacio,
 * movidas en el hilo de la interfaz; el shader de la web pediría Skia, unos 6 MB para una pantalla. Solo detrás del
 * inicio de sesión. Con «Reducir movimiento» se quedan quietas.
 */
export interface VaporProps {
  /** Cuánto se aclara el centro para que se lea lo que va encima. */
  veil?: "strong" | "soft" | "none";
  /** `bottom` funde el borde de abajo con el fondo. */
  fade?: "bottom" | "none";
}

const VEIL = { strong: 0.9, soft: 0.35, none: 0 } as const;
const CLOUD_OPACITY = { light: 0.5, dark: 0.6 } as const;

/** Las nubes, de atrás a delante: dónde van, cuánto miden, su giro y qué tono de la marca llevan. */
const CLOUDS = [
  { x: "12%", y: "10%", width: "150%", height: "52%", rotate: "-18deg", tone: "primary", weight: 1 },
  { x: "95%", y: "26%", width: "130%", height: "46%", rotate: "24deg", tone: "primary", weight: 0.7 },
  { x: "10%", y: "72%", width: "140%", height: "50%", rotate: "20deg", tone: "primary", weight: 0.6 },
  { x: "92%", y: "92%", width: "160%", height: "54%", rotate: "-14deg", tone: "primary", weight: 0.9 },
  { x: "60%", y: "4%", width: "90%", height: "26%", rotate: "10deg", tone: "brandGradientFrom", weight: 0.3 },
] as const;

/** Cuánto tarda una nube en ir y volver, y cuánto se corre: despacio, para que se note sin distraer. */
const DRIFT_MS = 9000;
const DRIFT = { x: 26, y: 18, turn: 5 } as const;

/** Una nube que deriva. Cada una con su compás, para que no se muevan juntas. */
function Cloud({ index, rotate, children }: { index: number; rotate: string; children: React.ReactNode }) {
  const isStill = useReducedMotion();
  const drift = useSharedValue(0);
  const base = parseFloat(rotate);
  const side = index % 2 === 0 ? 1 : -1;
  React.useEffect(() => {
    if (isStill) return;
    drift.set(withRepeat(withTiming(1, { duration: DRIFT_MS + index * 1700, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(drift);
  }, [drift, index, isStill]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: drift.get() * DRIFT.x * side }, { translateY: drift.get() * -DRIFT.y * side }, { rotate: `${base + drift.get() * DRIFT.turn * side}deg` }],
  }));
  return <Animated.View style={[FILL, style]}>{children}</Animated.View>;
}

export function Vapor({ veil = "none", fade = "none" }: VaporProps) {
  const { theme } = useVahoTheme();
  const id = useGradientId("vapor-fade");
  if (usePlainBackdrop()) return null;
  const { colors, mode } = theme;
  return (
    <Backdrop testID="vapor">
      {CLOUDS.map(({ rotate, tone, weight, ...spot }, index) => {
        const opacity = CLOUD_OPACITY[mode] * weight;
        return (
          <Cloud key={`${spot.x}-${spot.y}`} index={index} rotate={rotate}>
            <Glow
              {...spot}
              stops={[
                { offset: 0, color: colors[tone], opacity },
                { offset: 0.45, color: colors[tone], opacity: opacity * 0.45 },
                { offset: 1, color: colors[tone], opacity: 0 },
              ]}
            />
          </Cloud>
        );
      })}
      {veil === "none" ? null : (
        <Glow
          x="50%"
          y="50%"
          width="170%"
          height="110%"
          stops={[
            { offset: 0, color: colors.background, opacity: VEIL[veil] },
            { offset: 0.5, color: colors.background, opacity: VEIL[veil] * 0.75 },
            { offset: 1, color: colors.background, opacity: 0 },
          ]}
        />
      )}
      {fade === "bottom" ? (
        <Svg width="100%" height="100%" style={FILL} {...svgA11y()}>
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.55" stopColor={colors.background} stopOpacity={0} />
              <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      ) : null}
    </Backdrop>
  );
}
