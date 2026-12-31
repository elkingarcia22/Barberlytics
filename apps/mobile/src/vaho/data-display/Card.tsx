import * as React from "react";
import { View, type ViewProps } from "react-native";

import { VahoPressable } from "~/vaho/primitives";
import { cn } from "~/vaho/utils";

/**
 * Card: la superficie de un bloque. Con `onPress` se pulsa entera (escala 0,98 queda para cuando la
 * pida una pantalla: hoy cambia el fondo, como un botón). Sin caja dentro de caja: el borde lo pone
 * la pieza pequeña.
 */
export interface CardProps extends ViewProps {
  className?: string;
  onPress?: () => void;
  /** Lo que lee el lector: con `onPress`, resume la tarjeta. */
  "aria-label"?: string;
}

export function Card({ className, onPress, children, "aria-label": label, ...props }: CardProps) {
  const base = cn("gap-stack rounded-2xl border border-border/60 bg-card p-card", className);
  if (onPress) {
    return (
      <VahoPressable testID={props.testID} role="button" accessibilityLabel={label} onPress={onPress} className={base} pressedClassName="active:bg-muted">
        {children}
      </VahoPressable>
    );
  }
  return (
    <View className={base} accessibilityLabel={label} {...props}>
      {children}
    </View>
  );
}

/** La línea que separa dos grupos dentro de una superficie. */
export function Separator({ className, vertical = false }: { className?: string; vertical?: boolean }) {
  return <View role="separator" className={cn(vertical ? "w-px self-stretch" : "h-px w-full", "bg-border", className)} />;
}
