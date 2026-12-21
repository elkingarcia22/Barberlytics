import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from "@expo-google-fonts/inter";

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
