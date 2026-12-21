import type { DensityScale, RadiusScale, ResolvedMode } from "@/themes/buildTokens";
import { hexToRgb } from "@/themes/color";
import type { ThemePreset } from "@/themes/presets";

import { bezierOf, colorOf, cssVarsFor, dimensionOf, durationOf, type CssVars } from "./resolveTokens";

/**
 * El tema de Vaho para React Native. Sale de los mismos datos que la web (tokens.json +
 * buildThemeTokens): no hay un solo color escrito aquí. Los nombres son los de las clases de la web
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
} as const;

export type ColorName = keyof typeof COLOR_VARS;

const RADII = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl"] as const;
export type RadiusName = (typeof RADII)[number] | "full";

const SPACES = ["1", "2", "3", "4", "5", "6", "8", "10", "12", "16", "inline", "stack", "card", "page", "section"] as const;
export type SpaceName = (typeof SPACES)[number];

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
  const colors = Object.fromEntries(
    Object.entries(COLOR_VARS).map(([name, cssVar]) => [name, colorOf(vars, cssVar)]),
  ) as Record<ColorName, string>;

  const radius = {
    ...(Object.fromEntries(RADII.map((r) => [r, dimensionOf(vars, `--radius-${r}`)])) as Record<(typeof RADII)[number], number>),
    full: 9999,
  };
  const space = Object.fromEntries(SPACES.map((s) => [s, dimensionOf(vars, `--space-${s}`)])) as Record<SpaceName, number>;
  const duration = Object.fromEntries(DURATIONS.map((d) => [d, durationOf(vars, `--duration-${d}`)])) as Record<DurationName, number>;

  const nativewindVars: Record<string, string> = {};
  for (const [name, cssVar] of Object.entries(COLOR_VARS)) nativewindVars[cssVar] = channels(colors[name as ColorName]);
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
    nativewindVars,
  };
}
