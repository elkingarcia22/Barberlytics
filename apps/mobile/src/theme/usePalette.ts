import { useColorScheme } from "react-native";

import { provisionalColors, type ProvisionalPalette } from "./provisional";

/** La paleta del modo del sistema (claro u oscuro). */
export function usePalette(): ProvisionalPalette {
  return provisionalColors[useColorScheme() === "dark" ? "dark" : "light"];
}
