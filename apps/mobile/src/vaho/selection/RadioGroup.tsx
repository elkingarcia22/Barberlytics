import * as React from "react";
import { View } from "react-native";

import { readOnlyHint, spokenHint, useField } from "~/vaho/forms/Field";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { SelectMark } from "./SelectMark";

/**
 * RadioGroup: elegir una entre pocas opciones a la vista (ola C). En móvil se pasan datos, no hijos,
 * y siempre va en vertical. Cada opción es una fila entera de 44 pt con su rol de radio. Con más de
 * cinco opciones, mejor `select`.
 */
export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: readonly RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-label": string;
  className?: string;
}

export function RadioGroup({ options, value: valueProp, defaultValue, onValueChange, disabled: disabledProp, readOnly: readOnlyProp, "aria-label": ariaLabel, className }: RadioGroupProps) {
  const field = useField();
  const disabled = disabledProp ?? field?.disabled ?? false;
  const readOnly = readOnlyProp ?? field?.readOnly ?? false;
  const [own, setOwn] = React.useState(defaultValue);
  const value = valueProp ?? own;
  // El error se dice en la opción a la que llega el lector: la elegida o, sin ninguna, la primera.
  const entry = Math.max(0, options.findIndex((option) => option.value === value));

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={ariaLabel} className={cn("gap-0.5", className)}>
      {options.map((option, index) => {
        const checked = option.value === value;
        const off = disabled || option.disabled;
        return (
          <VahoPressable
            key={option.value}
            ref={index === entry ? field?.targetRef : undefined}
            onPress={readOnly ? undefined : () => {
              if (checked) return;
              haptic("selection");
              if (valueProp === undefined) setOwn(option.value);
              onValueChange?.(option.value);
            }}
            disabled={off}
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled: off }}
            accessibilityLabel={option.label}
            accessibilityHint={readOnlyHint(readOnly, index === entry && field?.invalid ? spokenHint(field, option.description) : option.description)}
            accessibilityValue={{ text: `${index + 1} de ${options.length}` }}
            className={cn("min-h-11 flex-row items-start gap-3 py-2.5", off && "opacity-60")}
          >
            <SelectMark kind="radio" checked={checked} invalid={field?.invalid} />
            <View className="flex-1 gap-0.5">
              <Text>{option.label}</Text>
              {option.description ? <Text size="sm" tone="muted">{option.description}</Text> : null}
            </View>
          </VahoPressable>
        );
      })}
    </View>
  );
}
