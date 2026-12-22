import { render } from "@testing-library/react-native";
import type * as React from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ActionSheetProvider } from "~/vaho/overlays/ActionSheetProvider";
import { VahoThemeProvider } from "~/vaho/theme";

const METRICS = { frame: { x: 0, y: 0, width: 375, height: 812 }, insets: { top: 47, right: 0, bottom: 34, left: 0 } };

/** Lo que la app pone en la raíz (`src/app/_layout.tsx`): gestos, área segura, tema y hojas. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <GestureHandlerRootView>
      <SafeAreaProvider initialMetrics={METRICS}>
        <VahoThemeProvider>
          <ActionSheetProvider>{children}</ActionSheetProvider>
        </VahoThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export function renderVaho(ui: React.ReactElement) {
  return render(ui, { wrapper: Providers });
}
