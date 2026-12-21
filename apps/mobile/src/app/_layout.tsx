import "../global.css";

import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as React from "react";

import { AppTabs } from "~/components/AppTabs";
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

export default function RootLayout() {
  const fontsReady = useVahoFonts();
  React.useEffect(() => {
    if (fontsReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsReady]);
  if (!fontsReady) return null;

  return (
    <VahoThemeProvider>
      <NavigationTheme>
        <AppTabs />
      </NavigationTheme>
    </VahoThemeProvider>
  );
}
