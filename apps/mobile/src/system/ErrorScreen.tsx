import type { ErrorBoundaryProps } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as React from "react";
import { ScrollView } from "react-native";

import { EmptyState } from "~/vaho/feedback/EmptyState";
import { Button } from "~/vaho/primitives";
import { VahoThemeProvider } from "~/vaho/theme";

import { reportCrash } from "./crashReport";

/**
 * Lo que se ve cuando una pantalla falla, en lugar de que la app se cierre. Expo Router la pone en el sitio de
 * toda la app (`export { ErrorScreen as ErrorBoundary }` en `src/app/_layout.tsx`), así que trae su propio
 * tema: lo de la raíz ya no está. La sesión sigue guardada y al reintentar se vuelve a leer.
 */
export function ErrorScreen({ error, retry }: ErrorBoundaryProps) {
  React.useEffect(() => {
    reportCrash(error, { source: "screen" });
  }, [error]);
  React.useEffect(() => {
    // Si falló al arrancar, la portada sigue puesta y taparía esto.
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);
  return (
    <VahoThemeProvider>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}>
        <EmptyState
          icon="error"
          title="Algo falló y no pudimos abrir la app"
          description="Lo que ya guardaste sigue ahí. Si estabas cobrando, revisa la caja antes de cobrar otra vez."
          action={<Button onPress={() => void retry()}>Intentar de nuevo</Button>}
        />
      </ScrollView>
    </VahoThemeProvider>
  );
}
