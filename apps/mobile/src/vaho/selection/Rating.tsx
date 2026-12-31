import * as React from "react";
import { View, type GestureResponderEvent } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";

/**
 * Rating (ola C): estrellas. Para leer, pequeñas; para calificar (`lg`), de 32 con blanco de 44, y se
 * puede deslizar el dedo por encima: vibra en cada estrella. Para el lector es ajustable.
 */
export interface RatingProps {
  value: number;
  onValueChange?: (value: number) => void;
  max?: number;
  size?: "sm" | "lg";
  /** Junto a la nota: «4,8 · 120 reseñas». */
  caption?: string;
  "aria-label"?: string;
}

const STAR = { sm: 16, lg: 44 } as const;

export function Rating({ value, onValueChange, max = 5, size = onValueChange ? "lg" : "sm", caption, "aria-label": ariaLabel = "Calificación" }: RatingProps) {
  const { theme } = useVahoTheme();
  const editable = Boolean(onValueChange);
  const width = React.useRef(0);
  const last = React.useRef(value);

  const fromTouch = (event: GestureResponderEvent) => {
    if (!onValueChange || !width.current) return;
    const star = Math.min(max, Math.max(1, Math.ceil((event.nativeEvent.locationX / width.current) * max)));
    if (star !== last.current) {
      last.current = star;
      haptic("selection");
      onValueChange(star);
    }
  };

  const stars = (
    <View
      className="flex-row"
      onLayout={(e) => {
        width.current = e.nativeEvent.layout.width;
      }}
      onStartShouldSetResponder={() => editable}
      onMoveShouldSetResponder={() => editable}
      onResponderGrant={(event) => {
        // La nota pudo cambiar desde fuera (al borrar el formulario): cada toque parte de la de ahora.
        last.current = value;
        fromTouch(event);
      }}
      onResponderMove={fromTouch}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
    >
      {Array.from({ length: max }, (_, i) => (
        // `locationX` se mide desde la vista tocada: sin esto sería la estrella, no la fila.
        <View key={i} pointerEvents="none" style={{ width: STAR[size], height: STAR[size] }} className="items-center justify-center">
          <ThemaIcon name="star" size={size === "lg" ? "lg" : "sm"} color={i < Math.round(value) ? theme.colors.warning : theme.colors.borderStrong} filled={i < Math.round(value)} />
        </View>
      ))}
    </View>
  );

  return (
    <View
      className="flex-row items-center gap-2"
      accessible
      accessibilityRole={editable ? "adjustable" : "text"}
      accessibilityLabel={ariaLabel}
      accessibilityValue={{ text: `${value} de ${max} estrellas` }}
      accessibilityActions={editable ? [{ name: "increment" }, { name: "decrement" }] : undefined}
      onAccessibilityAction={(e) => onValueChange?.(Math.min(max, Math.max(1, value + (e.nativeEvent.actionName === "increment" ? 1 : -1))))}
    >
      {stars}
      {caption ? (
        <Text size="sm" tone="muted" tabular>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}
