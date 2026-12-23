import * as React from "react";
import { StyleSheet, View, type ViewProps } from "react-native";

/** Todo lo de atmósfera es fondo: no recibe toques y el lector lo salta. */
export const DECORATIVE = {
  pointerEvents: "none",
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: "no-hide-descendants",
  "aria-hidden": true,
} as const satisfies ViewProps;

export const FILL = { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 } as const;

/**
 * Una capa que cubre a su padre, detrás de lo que se lee. Va primero entre sus hermanos. Con `overflow` no se
 * corta donde acaba el padre: para una luz más alta que un contenido corto.
 */
export function Backdrop({ testID, overflow = false, children }: { testID: string; overflow?: boolean; children: React.ReactNode }) {
  return (
    <View {...DECORATIVE} testID={testID} style={overflow ? FILL : styles.layer}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ layer: { ...FILL, overflow: "hidden" } });

/** Un id de degradado propio de cada pieza: dos en la misma pantalla no se pisan. */
export function useGradientId(name: string): string {
  return `${name}-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
