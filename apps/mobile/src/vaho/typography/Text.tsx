import * as React from "react";
import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { cn } from "~/vaho/utils";
import { LARGE_TEXT_SCALE, MAX_SCALE, useBoldText, useFontScale } from "./scale";

/**
 * Text: la misma API que la web (size, weight, tone, variant, truncate, tabular), con tamaños de
 * teléfono (el cuerpo es 17, como en iOS). El peso sale de la familia Inter_*, no de fontWeight:
 * en Android una familia propia con fontWeight puede no encontrar el peso.
 */
export type TextSize = "xs" | "sm" | "base" | "lg" | "xl";
export type TextWeight = "normal" | "medium" | "semibold" | "bold";
export type TextTone = "default" | "secondary" | "muted" | "inverse" | "primary" | "positive" | "negative" | "warning";
export type TextVariant = "body" | "lead" | "muted" | "small" | "label" | "caption" | "code" | "eyebrow";

export const TEXT_SIZE: Record<TextSize, string> = {
  xs: "text-[13px] leading-[18px]",
  sm: "text-[15px] leading-[20px]",
  base: "text-[17px] leading-[22px]",
  lg: "text-[20px] leading-[25px]",
  xl: "text-[22px] leading-[28px]",
};
export const TEXT_WEIGHT: Record<TextWeight, string> = {
  normal: "font-body",
  medium: "font-body-medium",
  semibold: "font-body-semibold",
  bold: "font-body-bold",
};
const HEAVIER: Record<TextWeight, TextWeight> = { normal: "medium", medium: "semibold", semibold: "bold", bold: "bold" };
/** Los tonos de estado usan su versión de texto: la de relleno no llega a 4,5 sobre el fondo de la pantalla. */
export const TEXT_TONE: Record<TextTone, string> = {
  default: "text-text-primary",
  secondary: "text-text-secondary",
  muted: "text-text-muted",
  inverse: "text-text-inverse",
  primary: "text-primary-text",
  positive: "text-success-text",
  negative: "text-destructive-text",
  warning: "text-warning-text",
};
const PRESETS: Record<TextVariant, { size?: TextSize; weight?: TextWeight; tone?: TextTone; className?: string }> = {
  body: {},
  lead: { size: "base", tone: "secondary" },
  muted: { size: "sm", tone: "muted" },
  small: { size: "xs", weight: "medium" },
  label: { size: "sm", weight: "medium" },
  caption: { size: "xs", tone: "muted" },
  code: { size: "xs", className: "rounded bg-muted px-1" },
  eyebrow: { size: "xs", weight: "semibold", tone: "muted", className: "uppercase tracking-wide" },
};

/** El color y el peso que una caja (un botón) le pasa a su texto: en React Native no se heredan. */
export const TextClassContext = React.createContext<string | undefined>(undefined);

export interface TextProps extends RNTextProps {
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  variant?: TextVariant;
  truncate?: boolean;
  tabular?: boolean;
  className?: string;
  /** Tope de letra grande propio; por defecto, ninguno para el cuerpo. */
  maxScale?: number;
}

export function Text({ size, weight, tone, variant = "body", truncate, tabular, className, maxScale, style, ...props }: TextProps) {
  const inherited = React.useContext(TextClassContext);
  const scale = useFontScale();
  const bold = useBoldText();
  const preset = PRESETS[variant];
  const finalWeight = weight ?? preset.weight ?? "normal";
  return (
    <RNText
      numberOfLines={truncate ? (scale >= LARGE_TEXT_SCALE ? 2 : 1) : undefined}
      maxFontSizeMultiplier={maxScale ?? MAX_SCALE.body}
      style={tabular ? [{ fontVariant: ["tabular-nums"] }, style] : style}
      className={cn(
        TEXT_SIZE[size ?? preset.size ?? "base"],
        TEXT_WEIGHT[bold ? HEAVIER[finalWeight] : finalWeight],
        // El tono explícito gana; si no, lo que diga la caja; si no, el del variant.
        tone ? TEXT_TONE[tone] : inherited ?? TEXT_TONE[preset.tone ?? "default"],
        preset.className,
        className,
      )}
      {...props}
    />
  );
}
