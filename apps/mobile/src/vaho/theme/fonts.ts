// Cada peso por su ruta: importar desde la raíz del paquete mete los 18 archivos de Inter (6 MB en web).
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { useFonts } from "expo-font";

/**
 * Las letras de Vaho en la app. La web usa Inter por defecto (`DEFAULT_BODY_FONT`); en React Native
 * cada peso es una familia aparte, por eso van los cuatro que usa el sistema. Las parejas de
 * Personalización llegan con la pantalla de Personalización de la app.
 */
export const FONT_FAMILY = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

export type FontWeightName = keyof typeof FONT_FAMILY;

/** Cierto cuando las letras ya están listas para pintar. */
export function useVahoFonts(): boolean {
  const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  return loaded;
}
