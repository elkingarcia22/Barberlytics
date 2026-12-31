import * as React from "react";
import { StyleSheet, View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from "react-native-svg";

import { svgA11y } from "~/vaho/icons/svgA11y";
import { useVahoTheme } from "~/vaho/theme";

import { useAiGradient } from "./aiGradient";

/**
 * ClipperOrb: la presencia de Clipper, el poste hecho esfera de vidrio (ola H). Pintado con
 * react-native-svg y movido con Reanimated, en el hilo de la interfaz. Quieto por defecto: la vida
 * (`live`) solo se enciende en el chat y la voz, por batería. Decorativo: el nombre lo pone el texto.
 */
export type ClipperOrbState = "idle" | "listening" | "thinking";

export interface ClipperOrbProps {
  /** Lado en puntos. Bajo 32 va sin halo ni anillo. */
  size?: number;
  state?: ClipperOrbState;
  /** Sin halo ni anillo, junto a un texto. */
  bare?: boolean;
  /** Gira, respira y late. Con «Reducir movimiento» se queda quieto igual. */
  live?: boolean;
}

const BARE_UNDER = 32;
/** El lienzo es de 100×100. Las franjas van a 45°, así que bajar un periodo empalma el ciclo. */
const PERIOD = 24;
const STRIPES = Array.from({ length: 12 }, (_, index) => {
  const y = index * PERIOD - 52;
  return `M0 ${y + 50}L100 ${y - 50}V${y - 38}L0 ${y + 62}Z`;
}).join("");
/** El halo asoma un 30 % por lado; el anillo, un 5 %. */
const HALO = 0.3;
const RING = 0.05;

const SPIN_MS: Record<ClipperOrbState, number> = { idle: 1600, listening: 900, thinking: 900 };
const BREATHE_MS: Record<ClipperOrbState, number> = { idle: 2250, listening: 2250, thinking: 700 };
const RING_MS: Record<ClipperOrbState, number> = { idle: 6000, listening: 6000, thinking: 1400 };
const BEAT_MS = 600;

/** De 0 a 1 una y otra vez mientras `on`; apagado, vuelve al reposo. */
function useLoop(on: boolean, duration: number, pingPong: boolean) {
  const value = useSharedValue(0);
  React.useEffect(() => {
    if (!on) {
      value.set(0);
      return;
    }
    value.set(0);
    value.set(withRepeat(withTiming(1, { duration, easing: pingPong ? Easing.inOut(Easing.quad) : Easing.linear }), -1, pingPong));
    return () => cancelAnimation(value);
  }, [on, duration, pingPong, value]);
  return value;
}

export function ClipperOrb({ size = 128, state = "idle", bare = false, live = false }: ClipperOrbProps) {
  const { theme } = useVahoTheme();
  const { id, gradient, fill } = useAiGradient();
  const reduceMotion = useReducedMotion();
  const moving = live && !reduceMotion;
  const plain = bare || size < BARE_UNDER;
  const dark = theme.mode === "dark";
  const { background, foreground, aiStop1, aiStop2, aiStop3 } = theme.colors;
  // En claro, franjas y borde con tinta oscura: con el fondo, casi blanco, la esfera se lavaba.
  const stripe = dark ? { color: background, opacity: 0.72 } : { color: foreground, opacity: 0.32 };
  const edge = dark ? { color: background, opacity: 0.85 } : { color: foreground, opacity: 0.24 };

  const spin = useLoop(moving, SPIN_MS[state], false);
  const breathe = useLoop(moving && !plain, BREATHE_MS[state], true);
  const turn = useLoop(moving && !plain, RING_MS[state], false);
  const beat = useLoop(moving && state === "listening", BEAT_MS, true);
  const shift = (size * PERIOD) / 100;

  const spinStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -spin.get() * shift }] }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: 0.6 + breathe.get() * 0.35, transform: [{ scale: 1 + breathe.get() * 0.12 }] }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get() * 360}deg` }] }));
  const beatStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + beat.get() * 0.045 }] }));

  const halo = size * HALO;
  const ring = size * RING;
  return (
    <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={{ width: size, height: size }} testID="clipper-orb">
      {plain ? null : (
        <Animated.View style={[styles.layer, { top: -halo, right: -halo, bottom: -halo, left: -halo }, haloStyle]}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100" {...svgA11y()}>
            <Defs>
              <RadialGradient id={`${id}-halo`} cx="50%" cy="50%" r="50%">
                <Stop offset="0.5" stopColor={aiStop2} stopOpacity={0.55} />
                <Stop offset="0.72" stopColor={aiStop3} stopOpacity={0.22} />
                <Stop offset="1" stopColor={aiStop3} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={50} cy={50} r={50} fill={`url(#${id}-halo)`} />
          </Svg>
        </Animated.View>
      )}
      {plain ? null : (
        <Animated.View style={[styles.layer, { top: -ring, right: -ring, bottom: -ring, left: -ring }, ringStyle]}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100" {...svgA11y()}>
            <Path d="M50 1a49 49 0 0 1 49 49" stroke={aiStop1} strokeWidth={1.6} strokeLinecap="round" fill="none" />
            <Path d="M99 50a49 49 0 0 1-14.4 34.6" stroke={aiStop3} strokeWidth={1.6} strokeOpacity={0.6} strokeLinecap="round" fill="none" />
          </Svg>
        </Animated.View>
      )}
      <Animated.View style={[styles.layer, styles.fill, beatStyle]}>
        <View style={[styles.layer, styles.fill, styles.clip, { borderRadius: size / 2 }]}>
          <Svg width="100%" height="100%" {...svgA11y()}>
            <Defs>{gradient}</Defs>
            <Rect width="100%" height="100%" fill={fill} />
          </Svg>
          <Animated.View style={[styles.layer, { top: 0, left: 0, width: size, height: size * 1.4 }, spinStyle]}>
            <Svg width={size} height={size * 1.4} viewBox="0 0 100 140" {...svgA11y()}>
              <Path d={STRIPES} fill={stripe.color} fillOpacity={stripe.opacity} />
            </Svg>
          </Animated.View>
        </View>
        <View style={[styles.layer, styles.fill]}>
          <Svg width="100%" height="100%" viewBox="0 0 100 100" {...svgA11y()}>
            <Defs>
              <RadialGradient id={`${id}-shine`} cx="30%" cy="24%" r="34%">
                <Stop offset="0" stopColor="#fff" stopOpacity={0.75} />
                <Stop offset="0.5" stopColor="#fff" stopOpacity={0.12} />
                <Stop offset="1" stopColor="#fff" stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id={`${id}-edge`} cx="42%" cy="38%" r="68%">
                <Stop offset="0.5" stopColor={edge.color} stopOpacity={0} />
                <Stop offset="1" stopColor={edge.color} stopOpacity={edge.opacity} />
              </RadialGradient>
            </Defs>
            {plain ? null : <Circle cx={50} cy={50} r={50} fill={`url(#${id}-edge)`} />}
            <Circle cx={50} cy={50} r={50} fill={`url(#${id}-shine)`} />
          </Svg>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { position: "absolute" },
  fill: { top: 0, right: 0, bottom: 0, left: 0 },
  clip: { overflow: "hidden" },
});
