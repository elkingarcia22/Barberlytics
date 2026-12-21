import tokensJson from "@/styles/tokens.json";
import {
  buildRadiusTokens,
  buildSpacingTokens,
  buildThemeTokens,
  type DensityScale,
  type RadiusScale,
  type ResolvedMode,
} from "@/themes/buildTokens";
import { hslToHex, mix } from "@/themes/color";
import type { ThemePreset } from "@/themes/presets";

/**
 * Las variables CSS de la web, resueltas como las resuelve el navegador: primero `tokens.css` y el
 * mapa semántico de `globals.css` (desde `tokens.json`), encima `.dark` si toca, y encima el tema
 * elegido (`buildThemeTokens`), los radios y la densidad. Es exactamente el orden de la web.
 */
export type CssVars = Readonly<Record<string, string>>;

interface TokenGroup {
  [name: string]: { $type: string; $value: string };
}

const groupValues = (group: TokenGroup): Record<string, string> =>
  Object.fromEntries(Object.entries(group).map(([name, token]) => [name, token.$value]));

export interface CssVarOptions {
  preset: ThemePreset;
  mode: ResolvedMode;
  radius?: RadiusScale;
  density?: DensityScale;
}

export function cssVarsFor({ preset, mode, radius = "md", density = "normal" }: CssVarOptions): CssVars {
  const light = groupValues(tokensJson.light as TokenGroup);
  const dark = mode === "dark" ? groupValues(tokensJson.dark as TokenGroup) : {};
  return {
    ...light,
    ...dark,
    ...buildThemeTokens(preset, mode),
    ...buildRadiusTokens(radius),
    ...buildSpacingTokens(density),
  };
}

const MAX_DEPTH = 12;
const VAR_RE = /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))*[^()]*))?\)/;

/** Sustituye cada `var(--x)` por su valor, hasta que no quede ninguno. */
export function resolveVar(value: string, vars: CssVars, depth = 0): string {
  if (depth > MAX_DEPTH) throw new Error(`Variable circular o demasiado profunda: ${value}`);
  const match = VAR_RE.exec(value);
  if (!match) return value;
  const [whole, name, fallback] = match;
  const replacement = vars[name] ?? fallback ?? "";
  return resolveVar(value.replace(whole, replacement), vars, depth + 1);
}

const HSL_CHANNELS = /^(-?[\d.]+)(?:deg)?\s+([\d.]+)%\s+([\d.]+)%(?:\s*\/\s*[\d.]+%?)?$/;

/** Un color de la web (`#hex`, canales HSL de shadcn, `hsl()`, `color-mix()`) como `#rrggbb`. */
export function toHex(raw: string): string {
  const value = raw.trim();
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(value)) return `#${[...value.slice(1)].map((c) => c + c).join("")}`.toLowerCase();
  const channels = HSL_CHANNELS.exec(value);
  if (channels) return hslToHex({ h: Number(channels[1]), s: Number(channels[2]), l: Number(channels[3]) });
  const hsl = /^hsla?\((.*)\)$/.exec(value);
  if (hsl) return toHex(hsl[1].replace(/,/g, " ").replace(/\s+/g, " "));
  const mixMatch = /^color-mix\(in \w+,\s*(.+?)\s+([\d.]+)%,\s*(.+)\)$/.exec(value);
  if (mixMatch) {
    // `color-mix(X p%, Y)`: p de X y el resto de Y. Se mezcla en sRGB (la web lo hace en oklab):
    // la diferencia es de un par de unidades de luminosidad.
    const [, first, percent, second] = mixMatch;
    return mix(toHex(second), toHex(first), Number(percent) / 100);
  }
  if (value === "white") return "#ffffff";
  if (value === "black") return "#000000";
  throw new Error(`No sé leer este color: «${raw}»`);
}

/** La variable resuelta y convertida en color. */
export function colorOf(vars: CssVars, name: string): string {
  const value = vars[name];
  if (value === undefined) throw new Error(`No hay variable ${name}`);
  return toHex(resolveVar(value, vars));
}

/** «24px», «1.5rem» o un número suelto, como número de puntos de React Native. */
export function dimensionOf(vars: CssVars, name: string): number {
  const value = resolveVar(vars[name] ?? "", vars).trim();
  const px = /^(-?[\d.]+)px$/.exec(value);
  if (px) return Number(px[1]);
  const rem = /^(-?[\d.]+)rem$/.exec(value);
  if (rem) return Number(rem[1]) * 16;
  const num = Number(value);
  if (Number.isFinite(num)) return num;
  throw new Error(`No sé leer esta medida: ${name} = «${value}»`);
}

/** «150ms» o «0.3s» como milisegundos. */
export function durationOf(vars: CssVars, name: string): number {
  const value = resolveVar(vars[name] ?? "", vars).trim();
  const ms = /^([\d.]+)ms$/.exec(value);
  if (ms) return Number(ms[1]);
  const s = /^([\d.]+)s$/.exec(value);
  if (s) return Number(s[1]) * 1000;
  throw new Error(`No sé leer esta duración: ${name} = «${value}»`);
}

/** «cubic-bezier(a, b, c, d)» como los cuatro números (para Easing.bezier de Reanimated). */
export function bezierOf(vars: CssVars, name: string): readonly [number, number, number, number] {
  const value = resolveVar(vars[name] ?? "", vars);
  const m = /cubic-bezier\(([^)]+)\)/.exec(value);
  if (!m) throw new Error(`No sé leer esta curva: ${name} = «${value}»`);
  const [a, b, c, d] = m[1].split(",").map((n) => Number(n.trim()));
  return [a, b, c, d];
}
