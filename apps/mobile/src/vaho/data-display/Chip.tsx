import * as React from "react";

import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * Chip: un filtro que se prende y se apaga. Mide 32 de alto pero su zona de toque llega a 44/48
 * (hitSlop de VahoPressable). Vibra «selección» al cambiar, como un control del sistema.
 */
export interface ChipProps {
  selected?: boolean;
  onPress?: () => void;
  icon?: React.ReactNode;
  /** Un número al final («Hoy 4»). */
  count?: number;
  children: string;
  /** «checkbox» (se prende y se apaga, por defecto) o «radio» (una de un grupo, como FilterTiles). */
  role?: "checkbox" | "radio";
  className?: string;
}

export function Chip({ selected = false, onPress, icon, count, children, role = "checkbox", className }: ChipProps) {
  return (
    <VahoPressable
      role={role}
      aria-checked={selected}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={count === undefined ? children : `${children}, ${count}`}
      visualSize={{ height: 32, width: 72 }}
      onPress={() => {
        haptic("selection");
        onPress?.();
      }}
      className={cn(
        "h-8 flex-row items-center gap-1.5 self-start rounded-full border px-3",
        selected ? "border-primary bg-primary" : "border-border bg-card",
        className,
      )}
      pressedClassName={selected ? "active:opacity-80" : "active:bg-muted"}
    >
      {/* NativeWind en web no repinta el color al cambiar la clase: la key lo remonta. */}
      {icon}
      <Text key={selected ? "label-on" : "label-off"} maxScale={MAX_SCALE.chrome} weight="medium" size="sm" className={selected ? "text-primary-foreground" : "text-text-primary"}>
        {children}
      </Text>
      {count !== undefined ? (
        <Text key={selected ? "count-on" : "count-off"} maxScale={MAX_SCALE.chrome} size="xs" tabular className={selected ? "text-primary-foreground opacity-80" : "text-text-muted"}>
          {count}
        </Text>
      ) : null}
    </VahoPressable>
  );
}
