import * as React from "react";
import { View } from "react-native";

import { readOnlyHint, spokenHint, useField } from "~/vaho/forms/Field";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { SelectMark } from "./SelectMark";

/**
 * Checkbox: propia en las dos plataformas (ola C), porque iOS no tiene casilla. Con `label`, toda la
 * fila es el blanco táctil; sin él, la marca crece a 44 pt con hitSlop. Tres estados, como la web.
 */
export type CheckedState = boolean | "indeterminate";

export interface CheckboxProps {
  checked?: CheckedState;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: CheckedState) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  "aria-invalid"?: boolean;
  label?: string;
  description?: string;
  "aria-label"?: string;
  className?: string;
}

export function Checkbox({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  disabled: disabledProp,
  readOnly: readOnlyProp,
  "aria-invalid": invalidProp,
  label,
  description,
  "aria-label": accessibilityLabel,
  className,
}: CheckboxProps) {
  const field = useField();
  const [own, setOwn] = React.useState<CheckedState>(defaultChecked);
  const checked = checkedProp ?? own;
  const disabled = disabledProp ?? field?.disabled ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  const invalid = invalidProp ?? field?.invalid ?? false;

  const toggle = () => {
    const next = checked !== true;
    haptic("selection");
    if (checkedProp === undefined) setOwn(next);
    onCheckedChange?.(next);
  };

  return (
    <VahoPressable
      ref={field?.targetRef}
      onPress={readOnly ? undefined : toggle}
      disabled={disabled}
      visualSize={label ? undefined : { height: 24 }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: checked === "indeterminate" ? "mixed" : checked, disabled }}
      accessibilityLabel={accessibilityLabel ?? label ?? field?.label}
      accessibilityHint={readOnlyHint(readOnly, spokenHint(field, description))}
      className={cn(label ? "min-h-11 flex-row items-start gap-3 py-2.5" : "self-start", disabled && "opacity-60", className)}
    >
      <SelectMark kind="checkbox" checked={checked} invalid={invalid} />
      {label ? (
        <View className="flex-1 gap-0.5">
          <Text>{label}</Text>
          {description ? <Text size="sm" tone="muted">{description}</Text> : null}
        </View>
      ) : null}
    </VahoPressable>
  );
}
