import * as React from "react";
import { View } from "react-native";

import { haptic, type HapticMoment } from "~/vaho/haptics/haptics";
import { useVahoTheme, type ColorName } from "~/vaho/theme";
import { MAX_SCALE, Text, TextClassContext } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { Spinner } from "./Spinner";
import { TOUCH_TARGET, VahoPressable, type VahoPressableProps } from "./VahoPressable";

/**
 * Button: las mismas variantes y tamaños que la web; cambia lo que miden (ola B). `default` y `lg`
 * miden el blanco táctil; los compactos lo completan con hitSlop. Sin háptico por defecto: el
 * resultado vibra desde el aviso, cuando responde el servidor.
 */
export type ButtonVariant = "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
export type ButtonSize = "xs" | "sm" | "default" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg";

const HEIGHT: Record<ButtonSize, number> = {
  xs: 28,
  sm: 36,
  default: TOUCH_TARGET,
  lg: 52,
  "icon-xs": 28,
  "icon-sm": 36,
  icon: TOUCH_TARGET,
  "icon-lg": 52,
};
const PADDING: Record<ButtonSize, string> = {
  xs: "px-2.5 gap-1 rounded-md",
  sm: "px-3 gap-1.5 rounded-lg",
  default: "px-4 gap-2 rounded-xl",
  lg: "px-5 gap-2 rounded-xl",
  "icon-xs": "rounded-md",
  "icon-sm": "rounded-lg",
  icon: "rounded-xl",
  "icon-lg": "rounded-xl",
};
const LABEL_SIZE: Record<ButtonSize, string> = {
  xs: "text-[13px]",
  sm: "text-[15px]",
  default: "text-[17px]",
  lg: "text-[17px]",
  "icon-xs": "",
  "icon-sm": "",
  icon: "",
  "icon-lg": "",
};
const VARIANT: Record<ButtonVariant, { box: string; pressed: string; text: string; ripple: ColorName }> = {
  default: { box: "bg-primary", pressed: "active:bg-primary/80", text: "text-primary-foreground", ripple: "primaryForeground" },
  outline: { box: "border border-border bg-surface", pressed: "active:bg-muted", text: "text-text-primary", ripple: "textPrimary" },
  secondary: { box: "bg-muted", pressed: "active:bg-muted/70", text: "text-text-primary", ripple: "textPrimary" },
  ghost: { box: "", pressed: "active:bg-muted", text: "text-text-primary", ripple: "textPrimary" },
  destructive: { box: "bg-destructive/10", pressed: "active:bg-destructive/20", text: "text-destructive-text", ripple: "destructiveText" },
  link: { box: "", pressed: "active:opacity-70", text: "text-primary-text underline", ripple: "primaryText" },
};

interface ButtonBaseProps extends Omit<VahoPressableProps, "visualSize" | "pressedClassName" | "rippleColor" | "aria-label"> {
  variant?: ButtonVariant;
  /** Indicador dentro, no se puede pulsar y se anuncia ocupado. */
  loading?: boolean;
  /** Lo que dice mientras carga: «Cobrando…» (HIG). */
  loadingLabel?: string;
  /** Sin valor por defecto: el botón casi nunca vibra. */
  haptic?: HapticMoment;
  fullWidth?: boolean;
  children: React.ReactNode;
}

type IconSize = Extract<ButtonSize, `icon${string}`>;

/** El botón de solo icono no tiene texto que leer: sin `aria-label` no compila. */
export type ButtonProps = ButtonBaseProps & ({ size?: Exclude<ButtonSize, IconSize>; "aria-label"?: string } | { size: IconSize; "aria-label": string });

export const Button = React.forwardRef<React.ElementRef<typeof VahoPressable>, ButtonProps>(function Button(
  { variant = "default", size = "default", loading = false, loadingLabel, haptic: hapticMoment, fullWidth, disabled, onPress, className, children, ...props },
  ref,
) {
  const { theme } = useVahoTheme();
  const style = VARIANT[variant];
  const isIcon = size.startsWith("icon");
  const height = HEIGHT[size];
  const label = loading && loadingLabel ? loadingLabel : children;
  return (
    <VahoPressable
      ref={ref}
      role="button"
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      visualSize={{ height, width: isIcon ? height : undefined }}
      pressedClassName={style.pressed}
      rippleColor={theme.colors[style.ripple]}
      onPress={(event) => {
        if (hapticMoment) haptic(hapticMoment);
        onPress?.(event);
      }}
      style={{ minHeight: height, ...(isIcon ? { width: height } : null) }}
      className={cn("flex-row items-center justify-center overflow-hidden", PADDING[size], style.box, fullWidth && "w-full self-stretch", className)}
      {...props}
    >
      <TextClassContext.Provider value={cn("font-body-semibold", LABEL_SIZE[size], style.text)}>
        {loading ? <Spinner tone={style.ripple} label={loadingLabel ?? "Cargando"} /> : null}
        {typeof label === "string" ? (
          <Text maxScale={MAX_SCALE.chrome} numberOfLines={2} className="text-center">
            {label}
          </Text>
        ) : (
          <View className="shrink flex-row items-center gap-2">{label}</View>
        )}
      </TextClassContext.Provider>
    </VahoPressable>
  );
});
