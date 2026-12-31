import type { DensityScale, RadiusScale, ResolvedMode } from "@/themes/buildTokens";
import { hexToRgb } from "@/themes/color";
import type { ThemePreset } from "@/themes/presets";

import { fillsFor } from "./fills";
import { readableColors } from "./readable";
import { bezierOf, colorOf, cssVarsFor, dimensionOf, durationOf, type CssVars } from "./resolveTokens";
import { SCREEN_MARGIN } from "./spacing";

/**
 * El tema de Vaho para React Native. Sale de los mismos datos que la web (tokens.json +
 * buildThemeTokens): no hay un solo color escrito aquí. Cambian los rellenos suaves (`fills.ts`) y lo que no llegaba al contraste mínimo (`readable.ts`). Los nombres son los de las clases de la web
 * (`bg-primary`, `text-text-secondary`…), para que una pantalla se lea igual en las dos.
 */

/** Variable CSS de la web → nombre en el tema nativo. */
export const COLOR_VARS = {
  background: "--background",
  foreground: "--foreground",
  card: "--card",
  cardForeground: "--card-foreground",
  popover: "--popover",
  popoverForeground: "--popover-foreground",
  primary: "--primary",
  primaryForeground: "--primary-foreground",
  secondary: "--secondary",
  secondaryForeground: "--secondary-foreground",
  muted: "--muted",
  mutedForeground: "--muted-foreground",
  accent: "--accent",
  accentForeground: "--accent-foreground",
  destructive: "--destructive",
  destructiveForeground: "--destructive-foreground",
  destructiveText: "--destructive-text",
  success: "--success",
  successForeground: "--success-foreground",
  successText: "--success-text",
  warning: "--warning",
  warningForeground: "--warning-foreground",
  warningText: "--warning-text",
  info: "--info",
  infoForeground: "--info-foreground",
  infoText: "--info-text",
  cautionText: "--caution-text",
  border: "--border",
  borderStrong: "--color-border-strong",
  input: "--input",
  ring: "--ring",
  nav: "--nav",
  navForeground: "--nav-foreground",
  brand: "--color-brand",
  brandHover: "--color-brand-hover",
  brandPressed: "--color-brand-pressed",
  surface: "--color-surface",
  surfaceNav: "--color-surface-nav",
  surfaceMuted: "--color-surface-muted",
  surfaceSubtle: "--color-surface-subtle",
  tabTrack: "--color-tab-track",
  textPrimary: "--color-text-primary",
  textSecondary: "--color-text-secondary",
  textMuted: "--color-text-muted",
  textInverse: "--color-text-inverse",
  positive: "--color-positive",
  negative: "--color-negative",
  statusWarning: "--color-warning",
  statusCaution: "--color-yellow",
  statusInfo: "--color-info",
  aiBg: "--color-ai-bg",
  aiBorder: "--color-ai-border",
  aiGradientStart: "--color-ai-gradient-start",
  aiGradientEnd: "--color-ai-gradient-end",
  aiStop1: "--color-ai-stop-1",
  aiStop2: "--color-ai-stop-2",
  aiStop3: "--color-ai-stop-3",
  aiStop4: "--color-ai-stop-4",
  aiStop5: "--color-ai-stop-5",
  aiInk: "--color-ai-ink",
  brandGradientFrom: "--color-brand-gradient-from",
  brandGradientVia: "--color-brand-gradient-via",
  brandGradientTo: "--color-brand-gradient-to",
  indigo: "--color-indigo",
} as const;

/** Lo que solo existe en la app (`readable.ts`). */
const NATIVE_VARS = { primaryText: "--primary-text" } as const;

const ALL_VARS = { ...COLOR_VARS, ...NATIVE_VARS };

export type ColorName = keyof typeof ALL_VARS;

const RADII = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;
export type RadiusName = (typeof RADII)[number] | "full";

const SPACES = ["1", "2", "3", "4", "5", "6", "8", "10", "12", "16", "inline", "stack", "card", "page", "section"] as const;
export type SpaceName = (typeof SPACES)[number];

/**
 * En el teléfono hay un solo margen: 16, en la pantalla (`page`), dentro de un bloque (`card`). Entre
 * secciones van 20: separa sin mandar la lista abajo. No siguen a la densidad ni al 24 de la web (`docs/movil/REGLAS.md`, regla 2).
 */
const SECTION_GAP = 20;
const PHONE_SPACE: Partial<Record<SpaceName, number>> = { page: SCREEN_MARGIN, card: SCREEN_MARGIN, section: SECTION_GAP };

const DURATIONS = ["instant", "fast", "normal", "slow"] as const;
export type DurationName = (typeof DURATIONS)[number];

export interface NativeTheme {
  presetId: string;
  mode: ResolvedMode;
  colors: Readonly<Record<ColorName, string>>;
  radius: Readonly<Record<RadiusName, number>>;
  space: Readonly<Record<SpaceName, number>>;
  duration: Readonly<Record<DurationName, number>>;
  easing: {
    outExpo: readonly [number, number, number, number];
    standard: readonly [number, number, number, number];
    in: readonly [number, number, number, number];
  };
  /** La agenda: cuánto color llevan sus tarjetas (0–1) y cuánta saturación su paleta. */
  schedule: { pastel: number; chroma: number };
  /** Para NativeWind: `--nombre` → canales «r g b», así `bg-primary/10` funciona como en web. */
  nativewindVars: Readonly<Record<string, string>>;
}

export interface NativeThemeOptions {
  preset: ThemePreset;
  mode: ResolvedMode;
  radius?: RadiusScale;
  density?: DensityScale;
}

const channels = (hex: string) => hexToRgb(hex).join(" ");

export function buildNativeTheme(options: NativeThemeOptions): NativeTheme {
  const vars: CssVars = cssVarsFor(options);
  const webColors = Object.fromEntries(
    Object.entries(COLOR_VARS).map(([name, cssVar]) => [name, colorOf(vars, cssVar)]),
  ) as Record<keyof typeof COLOR_VARS, string>;
  const filled = { ...webColors, ...fillsFor(webColors, options.mode) };
  const colors = { ...filled, ...readableColors(filled, options.mode) };

  const radius = {
    ...(Object.fromEntries(RADII.map((r) => [r, dimensionOf(vars, `--radius-${r}`)])) as Record<(typeof RADII)[number], number>),
    full: 9999,
  };
  const space = Object.fromEntries(SPACES.map((s) => [s, PHONE_SPACE[s] ?? dimensionOf(vars, `--space-${s}`)])) as Record<SpaceName, number>;
  const duration = Object.fromEntries(DURATIONS.map((d) => [d, durationOf(vars, `--duration-${d}`)])) as Record<DurationName, number>;

  const nativewindVars: Record<string, string> = {};
  for (const [name, cssVar] of Object.entries(ALL_VARS)) nativewindVars[cssVar] = channels(colors[name as ColorName]);
  for (const r of RADII) nativewindVars[`--radius-${r}`] = `${radius[r]}px`;
  for (const s of SPACES) nativewindVars[`--space-${s}`] = `${space[s]}px`;

  return {
    presetId: options.preset.id,
    mode: options.mode,
    colors,
    radius,
    space,
    duration,
    easing: {
      outExpo: bezierOf(vars, "--ease-out-expo"),
      standard: bezierOf(vars, "--ease-standard"),
      in: bezierOf(vars, "--ease-in"),
    },
    schedule: { pastel: Number.parseFloat(vars["--schedule-pastel-strength"] ?? "16") / 100, chroma: Number(vars["--schedule-chroma"] ?? "1") },
    nativewindVars,
  };
}
