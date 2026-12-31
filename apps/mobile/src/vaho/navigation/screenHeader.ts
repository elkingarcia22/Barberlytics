import type { NativeStackNavigationOptions } from "expo-router";
import { Platform } from "react-native";

import { FONT_FAMILY, type NativeTheme } from "~/vaho/theme";

/**
 * screen-header: la cabecera de pantalla es la del sistema (ola A, decisión 6). En iOS, el título
 * grande que se pliega al hacer scroll; en Android, la barra pequeña de Material. Vaho solo pone el
 * color y la letra: nada de cabeceras dibujadas a mano.
 */
export function screenHeaderOptions(theme: NativeTheme, { large = true }: { large?: boolean } = {}): NativeStackNavigationOptions {
  return {
    headerLargeTitleEnabled: Platform.OS === "ios" && large,
    headerLargeTitleShadowVisible: false,
    headerShadowVisible: false,
    headerTransparent: false,
    headerStyle: { backgroundColor: theme.colors.background },
    headerTintColor: theme.colors.primaryText,
    headerTitleStyle: { fontFamily: FONT_FAMILY.semibold, color: theme.colors.textPrimary },
    headerLargeTitleStyle: { fontFamily: FONT_FAMILY.bold, color: theme.colors.textPrimary },
    headerBackButtonDisplayMode: "minimal",
    contentStyle: { backgroundColor: theme.colors.background },
  };
}
