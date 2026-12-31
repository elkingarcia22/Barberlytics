import * as React from "react";
import { Platform, Pressable, type Insets, type PressableProps } from "react-native";

import { useVahoTheme } from "~/vaho/theme";
import { cn } from "~/vaho/utils";

/**
 * La base de todo lo que se pulsa (ola B, decisiones 2 y 3). El blanco táctil mínimo es 44 pt en iOS y
 * 48 dp en Android: lo que mide menos se completa con `hitSlop` calculado. En iOS el pulsado cambia
 * el fondo con las mismas clases `active:` que la web; en Android es el ripple de Material al 10 %.
 */
export const TOUCH_TARGET = Platform.select({ ios: 44, android: 48, default: 44 });

/** El `hitSlop` que le falta a algo de `height`×`width` para llegar al blanco. */
export function hitSlopFor(height: number, width = height): Insets | undefined {
  const vertical = Math.max(0, Math.ceil((TOUCH_TARGET - height) / 2));
  const horizontal = Math.max(0, Math.ceil((TOUCH_TARGET - width) / 2));
  if (!vertical && !horizontal) return undefined;
  return { top: vertical, bottom: vertical, left: horizontal, right: horizontal };
}

export interface VahoPressableProps extends Omit<PressableProps, "children"> {
  className?: string;
  children?: React.ReactNode;
  /** El alto (y el ancho, si es cuadrado) que se dibuja; con él se calcula lo que falta del blanco. */
  visualSize?: { height: number; width?: number };
  /** Clases del pulsado en iOS y web (`active:bg-primary/80`). En Android lo hace el ripple. */
  pressedClassName?: string;
  /** El color del ripple de Android: el de lo que va encima. Sin él, el del texto. `null` lo quita. */
  rippleColor?: string | null;
}

export const VahoPressable = React.forwardRef<React.ElementRef<typeof Pressable>, VahoPressableProps>(function VahoPressable(
  { className, visualSize, pressedClassName, rippleColor, disabled, hitSlop, children, ...props },
  ref,
) {
  const slop = hitSlop ?? (visualSize ? hitSlopFor(visualSize.height, visualSize.width) : undefined);
  const { theme } = useVahoTheme();
  const android = Platform.OS === "android";
  // Solo onda lo que hace algo: una tarjeta que no abre nada no finge que sí.
  const responds = Boolean(props.onPress ?? props.onLongPress ?? props.onPressIn);
  const ripple = rippleColor === undefined ? theme.colors.textPrimary : rippleColor;
  return (
    <Pressable
      ref={ref}
      disabled={disabled}
      hitSlop={slop}
      android_ripple={android && responds && ripple ? { color: `${ripple}1A`, borderless: false, foreground: true } : undefined}
      className={cn(className, !android && pressedClassName, disabled && "opacity-50")}
      aria-disabled={disabled || undefined}
      {...props}
    >
      {children}
    </Pressable>
  );
});
