import * as React from "react";
import { Image, View } from "react-native";

import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** Avatar: la foto o, si no hay, las iniciales. El nombre siempre va al lector. */
export type AvatarSize = "sm" | "md" | "lg" | "xl";
const PX: Record<AvatarSize, number> = { sm: 28, md: 40, lg: 56, xl: 80 };

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase();
}

export function Avatar({ name, src, size = "md", className }: { name: string; src?: string | null; size?: AvatarSize; className?: string }) {
  // Se guarda qué foto falló, no «falló»: en una lista que recicla filas, la siguiente trae otra foto.
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const px = PX[size];
  return (
    <View accessibilityLabel={name} role="img" style={{ width: px, height: px }} className={cn("items-center justify-center overflow-hidden rounded-full bg-muted", className)}>
      {src && src !== failedSrc ? (
        <Image source={{ uri: src }} style={{ width: px, height: px }} onError={() => setFailedSrc(src)} accessibilityIgnoresInvertColors />
      ) : (
        <Text maxScale={MAX_SCALE.chrome} weight="semibold" tone="secondary" style={{ fontSize: Math.round(px * 0.38) }}>
          {initials(name)}
        </Text>
      )}
    </View>
  );
}
