import * as React from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from "react-native-reanimated";

import { Text } from "~/vaho/typography";

/**
 * Stepper (ola C): «Paso 2 de 4 · Servicios» con una barra fina. Los círculos con conectores de la
 * web no caben en un teléfono. En una hoja de varios pasos, Atrás sustituye a Cancelar desde el
 * segundo: eso lo hace FormSheet con `onBack`.
 */
export interface StepperStep {
  id: string;
  label: string;
}

export interface StepperProps {
  steps: readonly StepperStep[];
  /** Índice desde 0. */
  current: number;
}

export function Stepper({ steps, current }: StepperProps) {
  const reduceMotion = useReducedMotion();
  const index = Math.min(Math.max(current, 0), steps.length - 1);
  const progress = (index + 1) / steps.length;
  const bar = useAnimatedStyle(() => ({ width: reduceMotion ? `${progress * 100}%` : withTiming(`${progress * 100}%`, { duration: 220 }) }), [progress, reduceMotion]);
  const step = steps[index];

  return (
    <View
      className="gap-2"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Paso ${index + 1} de ${steps.length}: ${step?.label ?? ""}`}
      accessibilityValue={{ min: 1, max: steps.length, now: index + 1 }}
    >
      <Text size="sm" tone="secondary">
        <Text size="sm" weight="semibold">
          {`Paso ${index + 1} de ${steps.length}`}
        </Text>
        {step ? ` · ${step.label}` : ""}
      </Text>
      <View className="h-1 overflow-hidden rounded-full bg-muted">
        <Animated.View style={bar}>
          <View className="h-1 rounded-full bg-primary" />
        </Animated.View>
      </View>
    </View>
  );
}
