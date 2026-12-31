import * as React from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { createLocaleValue, LocaleContext, type LocaleId } from "@/i18n";
import { buildFontTokens, buildRadiusTokens, buildSpacingTokens, buildThemeTokens, type ThemePreset, type ThemeTokens } from "@/themes";
import { BARBERLYTICS_PRESET } from "./barberlyticsPreset";
import { useHostMode } from "./useHostMode";

/** La letra de la app de Barberlytics, que ya la carga en su `index.html`. */
const HOST_FONT = '"Source Sans 3", system-ui, sans-serif';

export interface VahoEmbeddedProps {
  children: React.ReactNode;
  /** El idioma activo en la app anfitriona. Vaho lo sigue y no guarda el suyo. */
  locale: LocaleId;
  preset?: ThemePreset;
  /** La letra de todo Vaho, títulos incluidos. Quien monta esto es quien la carga. */
  fontFamily?: string;
}

function useRootTokens(tokens: ThemeTokens) {
  React.useLayoutEffect(() => {
    const { style } = document.documentElement;
    for (const [name, value] of Object.entries(tokens)) style.setProperty(name, value);
    return () => {
      for (const name of Object.keys(tokens)) style.removeProperty(name);
    };
  }, [tokens]);
}

/**
 * Vaho dentro de otra app: se monta una vez, arriba del árbol. A diferencia de `ThemeProvider`, no manda:
 * sigue el modo y el idioma que ya tiene la app, no guarda nada en el navegador y en el `<html>` solo
 * escribe sus variables (`--primary`, `--space-card`…).
 */
export function VahoEmbedded({ children, locale, preset = BARBERLYTICS_PRESET, fontFamily = HOST_FONT }: VahoEmbeddedProps) {
  const mode = useHostMode();
  const tokens = React.useMemo<ThemeTokens>(
    () => ({
      ...buildThemeTokens(preset, mode),
      ...buildRadiusTokens("md"),
      ...buildSpacingTokens("normal"),
      ...buildFontTokens({ body: "system", heading: "same" }),
      "--font-body": fontFamily,
      "--font-heading": fontFamily,
    }),
    [preset, mode, fontFamily]
  );
  useRootTokens(tokens);

  // El contexto directo y no `LocaleProvider`, que además cambia el `lang` del documento: eso es de la app.
  const language = React.useMemo(
    () =>
      createLocaleValue(locale, () => {
        /* el idioma se cambia en la app anfitriona */
      }),
    [locale]
  );

  return (
    <LocaleContext.Provider value={language}>
      <TooltipProvider>{children}</TooltipProvider>
    </LocaleContext.Provider>
  );
}
