import * as React from "react";
import { Image, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useVahoTheme } from "~/vaho/theme";
import { cn } from "~/vaho/utils";

/**
 * IconTile: un icono sobre una baldosa tintada (10 % del tono, glifo pleno). Con `src` es la
 * miniatura de una cosa con foto y el icono de respaldo. `ai` lleva el degradado de la IA en SVG.
 */
export type IconTileTone = "primary" | "neutral" | "positive" | "negative" | "warning" | "info" | "ai";
export type IconTileSize = "sm" | "md" | "lg" | "xl";

const PX: Record<IconTileSize, { box: number; icon: "xs" | "sm" | "md"; radius: string }> = {
  sm: { box: 28, icon: "xs", radius: "rounded-sm" },
  md: { box: 36, icon: "sm", radius: "rounded-md" },
  lg: { box: 48, icon: "md", radius: "rounded-lg" },
  xl: { box: 64, icon: "md", radius: "rounded-xl" },
};

const TONE: Record<Exclude<IconTileTone, "ai">, { bg: string; icon: "primary" | "muted" | "positive" | "negative" | "warning" | "info" }> = {
  primary: { bg: "bg-primary/10", icon: "primary" },
  neutral: { bg: "bg-muted", icon: "muted" },
  positive: { bg: "bg-status-positive/10", icon: "positive" },
  negative: { bg: "bg-status-negative/10", icon: "negative" },
  warning: { bg: "bg-status-warning/10", icon: "warning" },
  info: { bg: "bg-status-info/10", icon: "info" },
};

export interface IconTileProps {
  icon: IconName;
  tone?: IconTileTone;
  size?: IconTileSize;
  shape?: "rounded" | "circle";
  src?: string | null;
  className?: string;
}

export function IconTile({ icon, tone = "primary", size = "md", shape = "rounded", src, className }: IconTileProps) {
  const { theme } = useVahoTheme();
  // Se guarda qué foto falló, no «falló»: en una lista que recicla filas, la siguiente trae otra foto.
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const gradientId = `vaho-ai-${React.useId().replace(/:/g, "")}`;
  const { box, icon: iconSize, radius } = PX[size];
  const showImage = Boolean(src) && src !== failedSrc;
  const ai = tone === "ai";
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ width: box, height: box }}
      className={cn("items-center justify-center overflow-hidden", shape === "circle" ? "rounded-full" : radius, !ai && TONE[tone].bg, className)}
    >
      {ai ? (
        <Svg width={box} height={box} style={{ position: "absolute" }}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={theme.colors.aiGradientStart} />
              <Stop offset="1" stopColor={theme.colors.aiGradientEnd} />
            </LinearGradient>
          </Defs>
          <Rect width={box} height={box} fill={`url(#${gradientId})`} />
        </Svg>
      ) : null}
      {/* Por encima del degradado: en web el SVG absoluto se pinta sobre lo que no está posicionado. */}
      <View style={{ zIndex: 1 }}>
        <ThemaIcon name={icon} size={iconSize} tone={ai ? "inverse" : TONE[tone].icon} />
      </View>
      {showImage && src ? <Image source={{ uri: src }} onError={() => setFailedSrc(src)} style={{ position: "absolute", width: box, height: box, zIndex: 2 }} /> : null}
    </View>
  );
}
