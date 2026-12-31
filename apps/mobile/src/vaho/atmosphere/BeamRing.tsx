import * as React from "react";
import { View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedProps, useReducedMotion, useSharedValue, withRepeat, withTiming, type SharedValue } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop, type RectProps } from "react-native-svg";
import { useIsFocused } from "expo-router";

import { svgA11y } from "~/vaho/icons/svgA11y";

import { Backdrop, useGradientId } from "./Backdrop";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

/** El borde entero, tenue mientras corre el haz y a la vista cuando está quieto. */
const RING_OPACITY = { running: 0.25, still: 0.7 } as const;
/** Trozos del haz, de la cola a la cabeza: se funde a lo largo, no a lo ancho. */
const SEGMENTS = [0.06, 0.16, 0.3, 0.46, 0.62, 0.78, 0.9, 1, 1, 1, 0.8, 0.4] as const;
/** Tapa la rendija entre dos trozos. */
const OVERLAP = 0.5;

/** El contorno de un rectángulo redondeado: sus lados rectos y un círculo entero de esquinas. */
export function perimeterOf(width: number, height: number, radius: number): number {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  return 2 * (width + height) - 8 * r + 2 * Math.PI * r;
}

function Segment({ progress, lead, length, perimeter, ...rect }: { progress: SharedValue<number>; lead: number; length: number; perimeter: number } & RectProps) {
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: -(lead + progress.get() * perimeter) }));
  return <AnimatedRect {...rect} strokeDasharray={[length, perimeter - length]} animatedProps={animatedProps} />;
}

export interface BeamRingProps {
  testID: string;
  radius: number;
  borderWidth: number;
  /** Largo del haz: en puntos, o la parte del contorno si es menor que 1. */
  length: number;
  /** Lo que tarda una vuelta, en ms. */
  duration: number;
  /** Por dónde de la vuelta empieza, de 0 a 1. */
  start?: number;
  active: boolean;
  colorFrom: string;
  colorTo: string;
}

/**
 * Lo común de los dos haces: un trazo que recorre el borde de su padre, movido en el hilo de la
 * interfaz. Se para con «Reducir movimiento» y al salir de la pantalla; quieto, es un borde degradado.
 */
export function BeamRing({ testID, radius, borderWidth, length, duration, start = 0, active, colorFrom, colorTo }: BeamRingProps) {
  const id = useGradientId("beam");
  const [box, setBox] = React.useState({ width: 0, height: 0 });
  const reduceMotion = useReducedMotion();
  const isFocused = useIsFocused();
  const running = !reduceMotion && isFocused && active;
  const progress = useSharedValue(start);
  React.useEffect(() => {
    if (!running) return;
    progress.set(start);
    progress.set(withRepeat(withTiming(start + 1, { duration, easing: Easing.linear }), -1));
    return () => cancelAnimation(progress);
  }, [running, duration, start, progress]);

  const width = box.width - borderWidth;
  const height = box.height - borderWidth;
  const rx = Math.max(0, Math.min(radius - borderWidth / 2, width / 2, height / 2));
  const perimeter = perimeterOf(width, height, rx);
  const step = Math.min(length < 1 ? length * perimeter : length, perimeter / 2) / SEGMENTS.length;
  const rect = { x: borderWidth / 2, y: borderWidth / 2, width, height, rx, ry: rx, fill: "none", stroke: `url(#${id})`, strokeWidth: borderWidth };
  return (
    <Backdrop testID={testID}>
      <View style={{ flex: 1 }} onLayout={({ nativeEvent: { layout } }) => setBox({ width: layout.width, height: layout.height })}>
        {width > 0 && height > 0 ? (
          <Svg width={box.width} height={box.height} {...svgA11y()}>
            <Defs>
              <LinearGradient id={id} x1={0} y1={0} x2={box.width} y2={box.height} gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor={colorFrom} />
                <Stop offset="1" stopColor={colorTo} />
              </LinearGradient>
            </Defs>
            <Rect {...rect} strokeOpacity={running ? RING_OPACITY.running : RING_OPACITY.still} />
            {running
              ? SEGMENTS.map((opacity, index) => (
                  <Segment key={index} {...rect} strokeOpacity={opacity} progress={progress} lead={index * step} length={step + OVERLAP} perimeter={perimeter} />
                ))
              : null}
          </Svg>
        ) : null}
      </View>
    </Backdrop>
  );
}
