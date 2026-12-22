import { Platform } from "react-native";

/**
 * Cómo se lee un dibujo: con nombre, es una imagen; sin él, el lector la salta. En la web, un `<svg>`
 * no entiende las props de accesibilidad de React Native y se le pasan las del navegador.
 */
export function svgA11y(label?: string): Record<string, unknown> {
  if (Platform.OS === "web") return label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  if (label) return { accessible: true, accessibilityRole: "image", accessibilityLabel: label };
  return { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" };
}
