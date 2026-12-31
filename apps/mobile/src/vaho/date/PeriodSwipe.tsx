import * as React from "react";
import { View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { haptic } from "~/vaho/haptics/haptics";

/** La parte del ancho que hay que recorrer, o la velocidad (pt/s) de un tirón, para dar un paso. */
const SWIPE_RATIO = 0.25;
const FLING_VELOCITY = 800;
/** El borde izquierdo es del gesto «atrás» del sistema. */
const EDGE = 24;
/** El contenido sigue al dedo solo un poco: avisa de que hay algo al lado sin parecer un carrusel. */
const FOLLOW = 0.3;

/** Hacia dónde da el paso un deslizar, o 0 si no llega. A la izquierda se avanza. */
export function swipeStep(distance: number, velocity: number, width: number, nextDisabled: boolean): 1 | -1 | 0 {
  "worklet";
  const isFling = Math.abs(velocity) >= FLING_VELOCITY && Math.sign(velocity) === Math.sign(distance);
  if (!width || (Math.abs(distance) < width * SWIPE_RATIO && !isFling)) return 0;
  if (distance > 0) return -1;
  return nextDisabled ? 0 : 1;
}

export interface PeriodSwipeProps {
  onStep: (direction: 1 | -1) => void;
  nextDisabled?: boolean;
  enabled?: boolean;
  /** Ocupa el alto que le dé su contenedor, y su contenido también. */
  fill?: boolean;
  children: React.ReactNode;
}

/** Deslizar el contenido de lado para pasar de periodo. Las flechas de `PeriodStepper` son su alternativa. */
export function PeriodSwipe({ onStep, nextDisabled = false, enabled = true, fill = false, children }: PeriodSwipeProps) {
  const reduceMotion = useReducedMotion();
  const width = useSharedValue(0);
  const offset = useSharedValue(0);
  const step = (direction: 1 | -1) => {
    haptic("selection");
    onStep(direction);
  };
  const pan = usePanGesture({
    enabled,
    activeOffsetX: [-15, 15],
    failOffsetY: [-12, 12],
    hitSlop: { left: -EDGE },
    onUpdate: (event) => {
      if (!reduceMotion) offset.value = event.translationX * FOLLOW;
    },
    onDeactivate: (event) => {
      offset.value = reduceMotion ? 0 : withSpring(0, { damping: 24, stiffness: 240 });
      const direction = swipeStep(event.translationX, event.velocityX, width.value, nextDisabled);
      if (direction) scheduleOnRN(step, direction);
    },
  });
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
  return (
    <GestureDetector gesture={pan}>
      <View
        className={fill ? "grow overflow-hidden" : "overflow-hidden"}
        onLayout={(event) => {
          width.value = event.nativeEvent.layout.width;
        }}
      >
        <Animated.View className={fill ? "grow" : undefined} style={style}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
}
