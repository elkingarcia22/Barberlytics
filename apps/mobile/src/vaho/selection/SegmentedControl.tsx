import * as React from "react";
import { View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import type { SegmentedControlProps } from "./segmentedTypes";

/**
 * Web (Expo web y la doc): no hay control del sistema, así que se dibuja como el `solid` de la web:
 * pista `tab-track` y el segmento activo en tarjeta. Cada segmento mide 36 y su toque llega a 44.
 */
export function SegmentedControl({ options, value, onChange, accessibilityLabel, disabled = false }: SegmentedControlProps) {
  return (
    <View role="tablist" accessibilityLabel={accessibilityLabel} className={cn("w-full flex-row rounded-lg bg-tab-track p-1", disabled && "opacity-50")}>
      {options.map((option, index) => {
        const active = option.value === value;
        const off = disabled || Boolean(option.disabled);
        return (
          <VahoPressable
            key={option.value}
            role="tab"
            aria-selected={active}
            accessibilityState={{ selected: active, disabled: off }}
            accessibilityHint={`${index + 1} de ${options.length}`}
            disabled={off}
            visualSize={{ height: 36, width: 64 }}
            onPress={() => {
              if (active) return;
              haptic("selection");
              onChange(option.value);
            }}
            className={cn("h-9 flex-1 flex-row items-center justify-center gap-1.5 rounded-md px-2", active && "bg-card shadow-sm")}
          >
            <Text key={active ? "on" : "off"} maxScale={MAX_SCALE.chrome} numberOfLines={1} size="sm" weight={active ? "semibold" : "medium"} tone={active ? "default" : "secondary"}>
              {option.label}
            </Text>
            {option.count !== undefined ? (
              <Text key={active ? "count-on" : "count-off"} maxScale={MAX_SCALE.chrome} size="xs" tabular tone="muted">
                {option.count}
              </Text>
            ) : null}
          </VahoPressable>
        );
      })}
    </View>
  );
}
