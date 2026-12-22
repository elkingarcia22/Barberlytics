import type * as React from "react";

import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import type { SystemPickerProps } from "./pickerTypes";

type PickButtonProps = Pick<SystemPickerProps, "label" | "valueText" | "valueSpoken" | "hint" | "invalid" | "disabled"> & { onPress?: () => void; children?: React.ReactNode };

/** El valor en una pastilla, como el selector compacto de iOS. Sin valor dice «Elegir». */
export function PickButton({ label, valueText, valueSpoken, hint, invalid, disabled, onPress, children }: PickButtonProps) {
  return (
    <VahoPressable
      onPress={onPress}
      disabled={disabled}
      visualSize={{ height: 36, width: 72 }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text: valueSpoken ?? valueText ?? "Sin elegir" }}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      pressedClassName="active:opacity-70"
      className={cn("min-h-9 items-center justify-center rounded-lg border bg-card px-3 py-1.5", invalid ? "border-destructive" : "border-border")}
    >
      <Text tabular tone={valueText ? "default" : "primary"}>
        {valueText ?? "Elegir"}
      </Text>
      {children}
    </VahoPressable>
  );
}
