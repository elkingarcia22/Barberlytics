import * as React from "react";
import { View } from "react-native";

import { useVahoTheme } from "~/vaho/theme";
import { cn } from "~/vaho/utils";

import { GrowFill } from "./GrowFill";

/** Progress: cuánto va de algo (0–100). Entra creciendo y sigue al valor. El lector lo lee como barra de progreso. */
export function Progress({ value, label, className }: { value: number; label?: string; className?: string }) {
  const { theme } = useVahoTheme();
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View
      role="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <GrowFill share={clamped / 100} color={theme.colors.primary} />
    </View>
  );
}
