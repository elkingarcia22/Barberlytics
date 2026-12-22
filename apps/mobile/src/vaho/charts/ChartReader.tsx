import * as React from "react";
import { View } from "react-native";

export interface ChartReaderProps {
  /** El titular: qué pasó. */
  label: string;
  /** El punto en el que está: «Martes, 23 citas». */
  value?: string;
  /** Al deslizar arriba (+1) o abajo (-1) con VoiceOver o TalkBack. */
  onStep: (direction: 1 | -1) => void;
  children: React.ReactNode;
}

/** Una gráfica es un solo elemento para el lector: dice el titular y se recorre punto por punto, como un control de volumen. */
export function ChartReader({ label, value, onStep, children }: ChartReaderProps) {
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={value ? { text: value } : undefined}
      accessibilityActions={[{ name: "increment", label: "Siguiente" }, { name: "decrement", label: "Anterior" }]}
      onAccessibilityAction={({ nativeEvent }) => onStep(nativeEvent.actionName === "decrement" ? -1 : 1)}
    >
      {children}
    </View>
  );
}

/** El siguiente de una lista, sin dar la vuelta. Sin ninguno elegido, se entra por el principio. */
export function stepIndex(current: number | null, direction: 1 | -1, count: number): number {
  if (current === null) return direction === 1 ? 0 : count - 1;
  return Math.max(0, Math.min(count - 1, current + direction));
}
