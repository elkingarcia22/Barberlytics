import * as React from "react";
import { View } from "react-native";

import { useField } from "~/vaho/forms/Field";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { TOUCH_TARGET, VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * El campo que abre un Select: se ve como un Input con el valor y la flecha. Es `combobox` para el
 * lector, que dice su nombre, el valor elegido y, si hay, el error.
 */
export interface SelectTriggerProps {
  valueLabel?: string;
  placeholder: string;
  onPress?: () => void;
  disabled?: boolean;
  invalid?: boolean;
  accessibilityLabel?: string;
  /** Para el menú de iOS, que se pone encima: entonces el campo solo se dibuja. */
  passive?: boolean;
  className?: string;
}

export function SelectTrigger({ valueLabel, placeholder, onPress, disabled: disabledProp, invalid: invalidProp, accessibilityLabel, passive, className }: SelectTriggerProps) {
  const field = useField();
  const disabled = disabledProp ?? field?.disabled ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;
  const name = accessibilityLabel ?? field?.label;
  const box = cn(
    "flex-row items-center gap-2 rounded-xl border bg-surface px-3",
    invalid ? "border-destructive" : "border-input",
    disabled && "bg-muted opacity-60",
    className,
  );
  const content = (
    <>
      <Text className="flex-1" tone={valueLabel ? "default" : "muted"} numberOfLines={2}>
        {valueLabel ?? placeholder}
      </Text>
      <ThemaIcon name="chevronDown" size="sm" tone="muted" />
    </>
  );
  if (passive) {
    return (
      <View style={{ minHeight: TOUCH_TARGET }} className={box} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {content}
      </View>
    );
  }
  return (
    <VahoPressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="combobox"
      accessibilityLabel={name}
      accessibilityValue={{ text: valueLabel ?? "Sin elegir" }}
      accessibilityHint={field?.hint}
      accessibilityState={{ disabled }}
      style={{ minHeight: TOUCH_TARGET }}
      pressedClassName="active:bg-muted"
      className={box}
    >
      {content}
    </VahoPressable>
  );
}
