import "../global.css";

import { QueryClientProvider } from "@tanstack/react-query";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { AgentProvider } from "~/agent/AgentProvider";
import { isEmbedded } from "~/embed/embed";
import { EmbedBridge } from "~/embed/EmbedBridge";
import { connectQueryClient, queryClient } from "~/data/queryClient";
import { SessionProvider, useSession } from "~/session/SessionProvider";
import { SignedInSystem, SystemProvider } from "~/system/SystemProvider";
import { SHORT_SHEET_ROWS } from "~/vaho/actions";
import { BiometricGate } from "~/vaho/device";
import { screenHeaderOptions } from "~/vaho/navigation";
import { ActionSheetProvider, sheetScreenOptions } from "~/vaho/overlays";
import { ThemaToaster } from "~/vaho/feedback";
import { LARGE_TEXT_SCALE, useFontScale } from "~/vaho/typography";
import { useVahoFonts, useVahoTheme, VahoThemeProvider } from "~/vaho/theme";

SplashScreen.preventAutoHideAsync().catch(() => {
  /* ya estaba oculta: nada que hacer */
});

function NavigationTheme({ children }: { children: React.ReactNode }) {
  const { theme } = useVahoTheme();
  // En la ficha de la doc, la pieza va sobre el fondo de la ficha; lo que abre, sobre el suyo.
  const isClear = usePathname().startsWith("/piezas/") && isEmbedded;
  const base = theme.mode === "dark" ? DarkTheme : DefaultTheme;
  const navTheme = React.useMemo(
    () => ({
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: isClear ? "transparent" : theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.textPrimary,
        border: theme.colors.border,
        notification: theme.colors.destructive,
      },
    }),
    [base, theme, isClear],
  );
  return <ThemeProvider value={navTheme}>{children}</ThemeProvider>;
}

/**
 * La pila raíz: las pestañas por rol y, encima, lo que se abre sobre ellas (hojas, la app de piezas). Lo que
 * enseña datos de la barbería solo existe con la sesión abierta; sin ella, un enlace a eso lleva a la entrada.
 * `key` vuelve a montar la navegación al cambiar de rol: las pestañas nativas no cambian en caliente.
 */
function RootStack() {
  const { theme } = useVahoTheme();
  const { status, sessionKey } = useSession();
  const isOpen = status === "authenticated" || status === "demo";
  const largeText = useFontScale() >= LARGE_TEXT_SCALE;
  return (
    <Stack
      key={sessionKey}
      screenOptions={screenHeaderOptions(theme, { large: false })}
    >
      <Stack.Screen name="index" options={{ headerShown: false, title: "Entrar" }} />
      <Stack.Protected guard={isOpen}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="voz" options={{ presentation: "fullScreenModal", headerShown: false, title: "Hablar con Clipper" }} />
        <Stack.Screen name="cuenta" options={{ ...sheetScreenOptions({ detents: ["half", "full"] }), title: "Tu cuenta" }} />
        <Stack.Screen name="cliente/nuevo" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cliente/[id]/editar" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cliente/[id]/nota" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cita/nueva" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cita/bloquear" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cita/[id]/editar" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cita/[id]/cobrar" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cobros/vender" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="meta" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="reclamo" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cobros/movimiento" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cobros/cierre" options={sheetScreenOptions({ detents: ["full"] })} />
        <Stack.Screen name="cobros/[id]/devolver" options={sheetScreenOptions({ detents: ["full"] })} />
      </Stack.Protected>
      <Stack.Screen name="piezas/index" options={{ title: "Piezas de Vaho" }} />
      <Stack.Screen name="piezas/[id]" options={{ title: "Pieza" }} />
      <Stack.Screen
        name="hoja-prueba"
        options={sheetScreenOptions({ detents: ["half", "full"] })}
      />
      <Stack.Screen name="formulario-prueba" options={sheetScreenOptions({ detents: ["full"] })} />
      <Stack.Screen name="nota-prueba" options={sheetScreenOptions({ detents: ["full"] })} />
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
      {/* La hoja del «⋯»: al alto de sus filas o, si son muchas, a media altura y con scroll. */}
      <Stack.Screen
        name="acciones/[id]"
        options={({ route }) => sheetScreenOptions({ detents: Number((route.params as { rows?: string } | undefined)?.rows) <= SHORT_SHEET_ROWS ? ["fit"] : ["half", "full"] })}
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
        name="detalle/[id]"
        options={{
          // Con letra grande la cifra no cabe a media altura: se abre completa.
          ...sheetScreenOptions({ detents: ["half", "full"], initialDetent: largeText ? 1 : 0 }),
          headerShown: true,
          title: "Detalle",
        }}
      />
      {/* Modales con su propia pila dentro: la hoja de Android no la admite. */}
      <Stack.Screen name="panel/[id]" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="plantillas/[id]" options={{ presentation: "modal", headerShown: false }} />
      <Stack.Screen name="atencion/[id]" options={{ title: "Por atender" }} />
      <Stack.Screen
        name="visor/[id]"
        options={{ presentation: "transparentModal", animation: "fade", headerShown: false, contentStyle: { backgroundColor: "transparent" } }}
      />
      <Stack.Screen name="comentario/[id]" options={sheetScreenOptions({ detents: ["full"] })} />
      <Stack.Screen name="avisos/[topic]" options={sheetScreenOptions({ detents: ["fit"] })} />
      <Stack.Screen name="procesos" options={{ ...sheetScreenOptions({ detents: ["half", "full"] }), headerShown: true, title: "Procesos" }} />
    </Stack>
  );
}

/** Lo de la sesión, detrás de la cara o la huella si la persona las activó. */
function SessionGate() {
  const { status, justSignedIn, signOut } = useSession();
  // La portada se queda hasta saber si hay sesión: así no se ve la entrada un instante.
  React.useEffect(() => {
    if (status !== "loading") SplashScreen.hideAsync().catch(() => undefined);
  }, [status]);
  if (status === "loading") return null;
  if (status !== "authenticated") return <RootStack />;
  return (
    <BiometricGate startOpen={justSignedIn} onUseCode={() => signOut({ keepPhone: true })}>
      <RootStack />
      <SignedInSystem />
    </BiometricGate>
  );
}

export default function RootLayout() {
  const fontsReady = useVahoFonts();
  React.useEffect(connectQueryClient, []);
  if (!fontsReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <VahoThemeProvider transparent={isEmbedded}>
          <NavigationTheme>
            <QueryClientProvider client={queryClient}>
              <SessionProvider>
                <ActionSheetProvider>
                  <AgentProvider>
                    <SystemProvider>
                      <EmbedBridge />
                      <SessionGate />
                    </SystemProvider>
                  </AgentProvider>
                  <ThemaToaster />
                </ActionSheetProvider>
              </SessionProvider>
            </QueryClientProvider>
          </NavigationTheme>
        </VahoThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
