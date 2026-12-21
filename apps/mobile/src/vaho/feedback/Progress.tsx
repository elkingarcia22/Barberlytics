import * as React from "react";
import { View } from "react-native";

import { cn } from "~/vaho/utils";

/** Progress: cuánto va de algo (0–100). El lector lo lee como barra de progreso. */
export function Progress({ value, label, className }: { value: number; label?: string; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <View
      role="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped) }}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <View className="h-full rounded-full bg-primary" style={{ width: `${clamped}%` }} />
    </View>
  );
}
