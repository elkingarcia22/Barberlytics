import type * as React from "react";
import { ScrollView, View } from "react-native";

import { TOUCH_TARGET } from "./VahoPressable";

export interface ChipRowProps {
  children: React.ReactNode;
  /** Lo que mide de alto lo que lleva: 32 los chips, 36 un botón `sm`. */
  height?: number;
  "aria-label"?: string;
  className?: string;
}

/**
 * La tira de chips que se desliza de lado. Un `ScrollView` recorta el `hitSlop` de lo que lleva dentro:
 * por eso mide el blanco táctil entero, y el margen negativo devuelve lo que sobra para que en pantalla
 * ocupe lo mismo que sus chips. Lo de arriba y lo de abajo van a 8 o más.
 */
export function ChipRow({ children, height = 32, "aria-label": accessibilityLabel, className }: ChipRowProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel={accessibilityLabel}
      className={className}
      style={{ marginVertical: -Math.max(0, TOUCH_TARGET - height) / 2 }}
      contentContainerStyle={{ minHeight: TOUCH_TARGET }}
      contentContainerClassName="items-center px-page"
    >
      {/* Dentro de su propia fila, un chip con `self-start` no se pega arriba del blanco. */}
      <View className="flex-row items-center gap-2">{children}</View>
    </ScrollView>
  );
}
