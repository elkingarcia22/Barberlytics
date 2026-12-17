import type * as React from "react";
import {
  buildCustomPreset,
  buildFontTokens,
  buildRadiusTokens,
  buildSpacingTokens,
  buildThemeTokens,
  DEFAULT_CUSTOM_COLORS,
  findFont,
  resolveHeadingFont,
  THEME_PRESETS,
  type CustomColors,
  type DensityScale,
  type FontId,
  type HeadingFontId,
  type RadiusScale,
  type ResolvedMode,
  type ThemePreset,
  type ThemeTokens,
} from "@/themes";

/**
 * Lo que la doc necesita para pintar un tema **dentro de una caja** sin tocar el tema de quien
 * mira: los tokens van como variables en el `style` del contenedor y todo lo que está dentro los
 * hereda. El tema global (y `localStorage["thema-theme"]`) no se entera.
 */
export interface ScopeOptions {
  preset: ThemePreset;
  mode: ResolvedMode;
  radius: RadiusScale;
  density: DensityScale;
  /** Las fuentes de quien mira: se usan si el preset no sugiere las suyas. */
  font: FontId;
  headingFont: HeadingFontId;
}

/** Las tipografías que tendría el tema: las suyas si las sugiere, si no las elegidas. */
export function scopeFonts({ preset, font, headingFont }: Pick<ScopeOptions, "preset" | "font" | "headingFont">) {
  const body = preset.fonts?.body ?? font;
  const heading = preset.fonts?.heading ?? headingFont;
  return { body, heading, bodyOption: findFont(body), headingOption: resolveHeadingFont(heading, body) };
}

export function scopeTokens(options: ScopeOptions): ThemeTokens {
  const { body, heading } = scopeFonts(options);
  return {
    ...buildThemeTokens(options.preset, options.mode),
    ...buildRadiusTokens(options.radius),
    ...buildSpacingTokens(options.density),
    ...buildFontTokens({ body, heading }),
  };
}

export function scopeStyle(options: ScopeOptions): React.CSSProperties {
  const dark = options.mode === "dark";
  // El vidrio de atmosphere.css se calcula en :root con el tema de quien mira; aquí se vuelve a
  // declarar para que lea los tokens de la caja y no los de fuera.
  const glass = {
    "--glass-fill": `color-mix(in srgb, var(--color-surface) ${dark ? 50 : 58}%, transparent)`,
    "--glass-solid": `color-mix(in srgb, var(--color-surface) ${dark ? 50 : 58}%, var(--color-bg-app))`,
    "--glass-field": "color-mix(in srgb, var(--color-surface) 70%, transparent)",
    "--glass-chip": "color-mix(in srgb, var(--color-bg-app) 45%, transparent)",
    "--glass-selected": "color-mix(in srgb, var(--color-surface) 88%, transparent)",
    "--glass-hover": "hsl(var(--foreground) / 0.05)",
    "--glass-tint": "hsl(var(--muted) / 0.6)",
    "--glass-edge": `hsl(var(--foreground) / ${dark ? 0.09 : 0.08})`,
    "--glass-shine": `inset 0 1px 0 hsl(${dark ? "var(--foreground) / 0.06" : "0 0% 100% / 0.7"})`,
    // Igual con la tinta de los estados (globals.css): se mezcla con el foreground de la caja.
    "--status-text-mix": dark ? "62%" : "45%",
    ...Object.fromEntries(
      ["success", "warning", "info", "destructive"].map((tone) => [
        `--${tone}-text`,
        `color-mix(in oklab, hsl(var(--${tone})) var(--status-text-mix), hsl(var(--foreground)))`,
      ]),
    ),
  };
  return {
    ...(scopeTokens(options) as unknown as React.CSSProperties),
    ...(glass as React.CSSProperties),
    background: "var(--color-bg-app)",
    color: "var(--color-text-primary)",
    fontFamily: "var(--font-body)",
    colorScheme: options.mode,
  };
}

/** Los 10 presets y, al final, «Personalizado» con los colores de fábrica (el oro y el azul de Premium). */
export const CATALOG: readonly ThemePreset[] = [...THEME_PRESETS, buildCustomPreset(DEFAULT_CUSTOM_COLORS)];

/** Colores de logos de barbería de ejemplo para probar «Personalizado». */
export const LOGO_SAMPLES: readonly { name: string; colors: CustomColors }[] = [
  { name: "Oro y azul", colors: DEFAULT_CUSTOM_COLORS },
  { name: "Amarillo y negro", colors: { primary: "#FACC15", secondary: "#1F2937" } },
  { name: "Vino y crema", colors: { primary: "#7F1D1D", secondary: "#D6B98C" } },
  { name: "Verde menta", colors: { primary: "#6EE7B7", secondary: "#0F766E" } },
  { name: "Gris carbón", colors: { primary: "#4B5563", secondary: "#9CA3AF" } },
];

export const RADIUS_LABELS: Readonly<Record<RadiusScale, string>> = { none: "Recto", sm: "Suave", md: "Normal", lg: "Amplio" };
export const DENSITY_LABELS: Readonly<Record<DensityScale, string>> = { compact: "Compacta", normal: "Normal", comfortable: "Amplia" };

/** `#rrggbb`, `hsl(...)` o canales `h s% l%`: algo que se pueda pintar como muestra. */
export function swatchOf(value: string): string | undefined {
  if (value.startsWith("#") || value.startsWith("rgb") || value.startsWith("hsl")) return value;
  if (/^\d+(\.\d+)? [\d.]+% [\d.]+%$/.test(value)) return `hsl(${value})`;
  return undefined;
}
