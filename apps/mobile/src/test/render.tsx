import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react-native";
import * as React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { createAppQueryClient } from "~/data/queryClient";
import { ActionSheetProvider } from "~/vaho/overlays/ActionSheetProvider";
import { VahoThemeProvider } from "~/vaho/theme";

const METRICS = { frame: { x: 0, y: 0, width: 375, height: 812 }, insets: { top: 47, right: 0, bottom: 34, left: 0 } };

/** Lo que la app pone en la raíz (`src/app/_layout.tsx`): gestos, área segura, tema y hojas. */
export function Providers({ children }: { children: React.ReactNode }) {
  // Cada prueba, con su caché: lo que pidió una no lo encuentra la siguiente.
  const [client] = React.useState(createAppQueryClient);
  React.useEffect(() => () => client.clear(), [client]);
  return (
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={METRICS}>
        <VahoThemeProvider>
          <QueryClientProvider client={client}>
            <ActionSheetProvider>{children}</ActionSheetProvider>
          </QueryClientProvider>
        </VahoThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export function renderVaho(ui: React.ReactElement) {
  return render(ui, { wrapper: Providers });
}
