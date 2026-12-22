import { vars } from "nativewind";
import * as React from "react";
import { useColorScheme, View } from "react-native";

import type { DensityScale, RadiusScale, ResolvedMode } from "@/themes/buildTokens";
import { DEFAULT_THEME_ID, findPreset, type ThemePreset } from "@/themes/presets";

import { buildNativeTheme, type NativeTheme } from "./nativeTheme";

export type ModePreference = "system" | ResolvedMode;

export interface ThemeSettings {
  presetId: string;
  /** Un tema que no está en la lista (el «Personalizado» de la barbería): manda sobre `presetId`. */
  preset?: ThemePreset;
  mode: ModePreference;
  radius: RadiusScale;
  density: DensityScale;
}

interface VahoThemeContextValue {
  theme: NativeTheme;
  settings: ThemeSettings;
  setSettings: (next: Partial<ThemeSettings>) => void;
}

const VahoThemeContext = React.createContext<VahoThemeContextValue | null>(null);

interface VahoThemeProviderProps {
  children: React.ReactNode;
  /** Valores de partida; los mismos ajustes que Personalización en la web. */
  initial?: Partial<ThemeSettings>;
  /** Sin fondo propio: dentro de la ficha de la doc, el fondo es el de la ficha. */
  transparent?: boolean;
}

/**
 * El tema de Vaho en la app: el mismo preset, modo, radio y densidad que en la web. Pinta las
 * variables que usa NativeWind en la raíz y da el tema resuelto a quien lo necesite en JS
 * (pestañas nativas, barras del sistema, gráficas).
 */
export function VahoThemeProvider({ children, initial, transparent = false }: VahoThemeProviderProps) {
  const system = useColorScheme();
  const [settings, setAll] = React.useState<ThemeSettings>({
    presetId: initial?.presetId ?? DEFAULT_THEME_ID,
    preset: initial?.preset,
    mode: initial?.mode ?? "system",
    radius: initial?.radius ?? "md",
    density: initial?.density ?? "normal",
  });
  const resolvedMode: ResolvedMode = settings.mode === "system" ? (system === "dark" ? "dark" : "light") : settings.mode;

  const theme = React.useMemo(
    () =>
      buildNativeTheme({
        preset: settings.preset ?? findPreset(settings.presetId),
        mode: resolvedMode,
        radius: settings.radius,
        density: settings.density,
      }),
    [settings.preset, settings.presetId, settings.radius, settings.density, resolvedMode],
  );

  const setSettings = React.useCallback((next: Partial<ThemeSettings>) => setAll((prev) => ({ ...prev, ...next })), []);
  const value = React.useMemo(() => ({ theme, settings, setSettings }), [theme, settings, setSettings]);
  const rootStyle = React.useMemo(() => vars(theme.nativewindVars), [theme]);

  return (
    <VahoThemeContext.Provider value={value}>
      <View style={[{ flex: 1, backgroundColor: transparent ? "transparent" : theme.colors.background }, rootStyle]}>{children}</View>
    </VahoThemeContext.Provider>
  );
}

export function useVahoTheme(): VahoThemeContextValue {
  const value = React.useContext(VahoThemeContext);
  if (!value) throw new Error("useVahoTheme fuera de <VahoThemeProvider>");
  return value;
}
