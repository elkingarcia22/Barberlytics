import * as React from "react";
import { View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** La API de la web: `value` y `onChange` en HEX mayúsculas, `swatches` sugeridas (del logo). */
export interface ColorPickerSwatch {
  color: string;
  label?: string;
}

export interface ColorPickerProps {
  value: string;
  onValueChange: (hex: string) => void;
  label?: string;
  swatches?: readonly ColorPickerSwatch[];
  swatchesLabel?: string;
}

export const HEX_COLOR = /^#([0-9a-f]{6})$/i;

export function ColorSwatches({ value, onValueChange, swatches = [], swatchesLabel = "Sugeridos" }: Omit<ColorPickerProps, "label">) {
  if (swatches.length === 0) return null;
  return (
    <View className="gap-2">
      <Text size="sm" weight="medium" tone="secondary">
        {swatchesLabel}
      </Text>
      <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={swatchesLabel}>
        {swatches.map(({ color, label }) => {
          const on = color.toLowerCase() === value.toLowerCase();
          return (
            <VahoPressable
              key={color}
              onPress={() => {
                haptic("selection");
                onValueChange(color.toUpperCase());
              }}
              visualSize={{ height: 36 }}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={label ?? color}
              className={cn("size-9 rounded-full border-2", on ? "border-text-primary" : "border-transparent")}
            >
              {/* El color es un dato de la barbería, no un token: va en style. */}
              <View className="m-0.5 flex-1 rounded-full" style={{ backgroundColor: color }} />
            </VahoPressable>
          );
        })}
      </View>
    </View>
  );
}
