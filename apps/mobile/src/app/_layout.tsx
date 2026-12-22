import "../global.css";

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { SessionProvider, useSession } from "~/session/SessionProvider";
import { screenHeaderOptions } from "~/vaho/navigation";
import { ActionSheetProvider, sheetScreenOptions } from "~/vaho/overlays";
import { ThemaToaster } from "~/vaho/feedback";
import { EMBED } from "~/demos/embed";
import { EmbedBridge } from "~/demos/EmbedBridge";
import { useVahoFonts, useVahoTheme, VahoThemeProvider } from "~/vaho/theme";

SplashScreen.preventAutoHideAsync().catch(() => {
  /* ya estaba oculta: nada que hacer */
});

function NavigationTheme({ children }: { children: React.ReactNode }) {
  const { theme } = useVahoTheme();
  const base = theme.mode === "dark" ? DarkTheme : DefaultTheme;
  const navTheme = React.useMemo(
    () => ({
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.destructive,
      },
    }),
    [base, theme],
  );
  return <ThemeProvider value={navTheme}>{children}</ThemeProvider>;
}

/**
 * La pila raíz: las pestañas por rol y, encima, lo que se abre sobre ellas (hojas, la app de piezas).
 * `key` vuelve a montar la navegación al cambiar de rol: las pestañas nativas no cambian en caliente.
 */
function RootStack() {
  const { theme } = useVahoTheme();
  const { sessionKey } = useSession();
  return (
    <Stack
      key={sessionKey}
      screenOptions={screenHeaderOptions(theme, { large: false })}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="piezas/index" options={{ title: "Piezas de Vaho" }} />
      <Stack.Screen name="piezas/[id]" options={{ title: "Pieza" }} />
      <Stack.Screen
        name="hoja-prueba"
        options={sheetScreenOptions({ detents: ["half", "full"] })}
      />
      <Stack.Screen name="formulario-prueba" options={sheetScreenOptions({ detents: ["full"] })} />
      <Stack.Screen name="seleccion/[id]" options={{ title: "Elegir" }} />
      <Stack.Screen name="buscar" options={{ title: "Buscar" }} />
      <Stack.Screen
        name="seleccion-hoja/[id]"
        options={{
          ...sheetScreenOptions({ detents: ["full"] }),
          headerShown: true,
          title: "Elegir",
        }}
      />
      <Stack.Screen
        name="filtros/[id]"
        options={{
          ...sheetScreenOptions({ detents: ["half", "full"] }),
          headerShown: true,
          title: "Filtros",
        }}
      />
      <Stack.Screen
        name="cuenta"
        options={{
          ...sheetScreenOptions({ detents: ["half", "full"] }),
          title: "Tu cuenta",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const fontsReady = useVahoFonts();
  React.useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady]);
  if (!fontsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <VahoThemeProvider initial={{ ...(EMBED.modo ? { mode: EMBED.modo } : {}), ...(EMBED.tema ? { presetId: EMBED.tema } : {}) }}>
          <EmbedBridge />
          <NavigationTheme>
            <SessionProvider>
              <ActionSheetProvider>
                <RootStack />
                <ThemaToaster />
              </ActionSheetProvider>
            </SessionProvider>
          </NavigationTheme>
        </VahoThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
