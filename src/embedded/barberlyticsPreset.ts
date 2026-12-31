import type * as React from "react";
import { hexToChannels, readableForeground, type ThemePreset } from "@/themes";

/**
 * El tema de la transición: los colores que la app de Barberlytics ya usa. El primario es su azul y no su
 * amarillo porque el primario también pinta enlaces y pestañas, y el amarillo sobre blanco no se lee
 * (1,8:1). El amarillo queda para el botón principal, con `accentStyle`.
 * No va en `THEME_PRESETS`: no es una opción del selector de la app de Vaho.
 */
export const BARBERLYTICS_PRESET: ThemePreset = {
  id: "barberlytics",
  name: "Barberlytics",
  description: "El azul y el amarillo de la app actual, sobre neutros grises.",
  primary: { light: "#3165CC", dark: "#7D9EE0" },
  neutral: "gray",
  neutralHue: 220,
  brandGradient: { light: ["#FFC67A", "#3165CC", "#254C99"], dark: ["#FFC67A", "#7D9EE0", "#3165CC"] },
};

/** El amarillo del botón principal de Barberlytics. */
export const BARBERLYTICS_ACCENT = "#F0B669";

/**
 * Pinta una pieza con el amarillo de marca sin tocar sus clases: `<Button style={accentStyle}>`. Cambia los
 * tokens solo para esa pieza, así que el hover, el foco y el texto encima siguen saliendo del sistema.
 */
export const accentStyle = {
  "--primary": hexToChannels(BARBERLYTICS_ACCENT),
  "--primary-foreground": hexToChannels(readableForeground(BARBERLYTICS_ACCENT)),
} as React.CSSProperties;
