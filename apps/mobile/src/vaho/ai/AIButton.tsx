import * as React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import type { IconName } from "@/icons/iconTypes";
import { haptic, type HapticMoment } from "~/vaho/haptics/haptics";
import { svgA11y } from "~/vaho/icons/svgA11y";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Spinner, TOUCH_TARGET, VahoPressable, type VahoPressableProps } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * AIButton: pedirle algo a Clipper (ola B). El principal es el poste con el degradado de IA; los de
 * contorno llevan el degradado en el filo y el orbe. Todo quieto: la vida la pone la respuesta. No
 * vibra al tocar; vibra el resultado.
 */
export type AIButtonVariant = "primary" | "secondary" | "subtle" | "outline";
export type AIButtonSize = "xs" | "sm" | "md" | "lg";

export interface AIButtonProps extends Omit<VahoPressableProps, "visualSize" | "pressedClassName" | "rippleColor" | "className"> {
  children: string;
  variant?: AIButtonVariant;
  size?: AIButtonSize;
  loading?: boolean;
  loadingLabel?: string;
  leftIcon?: IconName;
  rightIcon?: IconName;
  /** Una línea debajo: de dónde sale o qué va a hacer. */
  helperText?: string;
  fullWidth?: boolean;
  haptic?: HapticMoment;
}

const HEIGHT: Record<AIButtonSize, number> = { xs: 36, sm: 36, md: TOUCH_TARGET, lg: 52 };
const BOX: Record<AIButtonSize, string> = { xs: "px-3.5 gap-1.5", sm: "px-4 gap-1.5", md: "px-5 gap-2", lg: "px-6 gap-2.5" };
const LABEL: Record<AIButtonSize, "sm" | "base"> = { xs: "sm", sm: "sm", md: "base", lg: "base" };
const ORB: Record<AIButtonSize, number> = { xs: 16, sm: 18, md: 20, lg: 24 };

/** Franjas a 45° de 14 por cada 28, como el poste de la web; sobran por la derecha y las recorta el botón. */
const STRIPE = 28;
const STRIPES = Array.from({ length: 30 }, (_, index) => {
  const x = index * STRIPE;
  return `M${x} 0h${STRIPE / 2}l-64 64h-${STRIPE / 2}Z`;
}).join("");
const ORB_STRIPES = Array.from({ length: 6 }, (_, index) => `M${index * 24} 0h11l-100 100h-11Z`).join("");

export function AIButton({ children, variant = "primary", size = "md", loading = false, loadingLabel = "Generando…", leftIcon, rightIcon, helperText, fullWidth = false, haptic: moment, disabled, onPress, style, ...props }: AIButtonProps) {
  const { theme } = useVahoTheme();
  const { colors } = theme;
  const primary = variant === "primary";
  const outlined = variant === "secondary" || variant === "outline";
  const off = Boolean(disabled);
  const height = HEIGHT[size];
  const ink = off ? colors.textMuted : primary ? colors.aiInk : colors.textPrimary;
  const text = loading ? loadingLabel : children;
  // Cada icono en su `View`: en la web, un svg suelto queda debajo del fondo del botón.
  const icon = (name: IconName) => (
    <View>
      <ThemaIcon name={name} size="sm" color={primary || off ? ink : colors.primary} />
    </View>
  );
  return (
    <View className={cn("gap-1.5", fullWidth ? "self-stretch" : "self-start")}>
      <VahoPressable
        role="button"
        aria-busy={loading || undefined}
        accessibilityState={{ busy: loading, disabled: off || loading }}
        accessibilityLabel={text}
        disabled={off || loading}
        visualSize={{ height }}
        pressedClassName="active:opacity-80"
        rippleColor={ink}
        onPress={(event) => {
          if (moment) haptic(moment);
          onPress?.(event);
        }}
        // Ni generando ni desactivado se atenúa entero: lo primero lo dice el giro y lo segundo, el gris.
        style={[{ minHeight: height, opacity: 1 }, style as object]}
        className={cn("flex-row items-center justify-center overflow-hidden rounded-full", BOX[size], off && "border border-border bg-muted", !off && outlined && "bg-surface")}
        {...props}
      >
        {!off && primary ? <PoleFill /> : null}
        {!off && outlined ? <GradientEdge height={height} /> : null}
        {loading ? <Spinner tone={primary ? "aiInk" : "primary"} label={loadingLabel} /> : leftIcon ? icon(leftIcon) : primary ? null : (
          <View>
            <Orb size={ORB[size]} />
          </View>
        )}
        <Text size={LABEL[size]} weight="semibold" maxScale={MAX_SCALE.chrome} numberOfLines={2} style={{ color: ink }} className="shrink text-center">
          {text}
        </Text>
        {rightIcon && !loading ? icon(rightIcon) : null}
      </VahoPressable>
      {helperText ? (
        <Text size="xs" tone="muted" className={cn("px-1", fullWidth && "text-center")}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

function useAiGradient() {
  const { theme } = useVahoTheme();
  const id = `ai-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const { aiStop1, aiStop2, aiStop3, aiStop5 } = theme.colors;
  const gradient = (
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <Stop offset="0" stopColor={aiStop1} />
      <Stop offset="0.4" stopColor={aiStop2} />
      <Stop offset="0.75" stopColor={aiStop3} />
      <Stop offset="1" stopColor={aiStop5} />
    </LinearGradient>
  );
  return { id, gradient, fill: `url(#${id})` };
}

function PoleFill() {
  const { gradient, fill } = useAiGradient();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" {...svgA11y()}>
        <Defs>{gradient}</Defs>
        <Rect width="100%" height="100%" fill={fill} />
        <Path d={STRIPES} fill="#000" fillOpacity={0.12} />
      </Svg>
    </View>
  );
}

/** El filo: el degradado llena el botón y una superficie medio punto más adentro lo deja en línea. */
function GradientEdge({ height }: { height: number }) {
  const { gradient, fill } = useAiGradient();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" {...svgA11y()}>
        <Defs>{gradient}</Defs>
        <Rect width="100%" height="100%" rx={height / 2} fill={fill} />
      </Svg>
      <View className="absolute inset-[1.5px] rounded-full bg-surface" />
    </View>
  );
}

/** El orbe de Clipper, quieto y pequeño. El vivo llega con el chat (ola H). */
function Orb({ size }: { size: number }) {
  const { id, gradient, fill } = useAiGradient();
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" {...svgA11y()}>
      <Defs>
        {gradient}
        <ClipPath id={`${id}-clip`}>
          <Circle cx={50} cy={50} r={50} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${id}-clip)`}>
        <Rect width={100} height={100} fill={fill} />
        <Path d={ORB_STRIPES} fill="#fff" fillOpacity={0.45} />
      </G>
    </Svg>
  );
}
