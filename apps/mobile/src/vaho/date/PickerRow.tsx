import * as React from "react";
import { View } from "react-native";

import { Field, readOnlyHint, useField } from "~/vaho/forms/Field";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { LARGE_TEXT_SCALE, useFontScale } from "~/vaho/typography/scale";

import type { SystemPickerProps } from "./pickerTypes";
import { SystemPicker } from "./SystemPicker";

export interface PickerRowProps {
  /** El nombre de la fila y del selector: «Fecha del bloqueo». */
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

type Inner = Pick<SystemPickerProps, "value" | "initial" | "min" | "max" | "onPick" | "label" | "valueText" | "valueSpoken"> & { onClear?: () => void };

function PickerControl({ onClear, ...props }: Inner) {
  const field = useField();
  const readOnly = field?.readOnly ?? false;
  // El selector del sistema no tiene «solo lectura»: se bloquea, y la pista dice por qué.
  const disabled = (field?.disabled ?? false) || readOnly;
  return (
    <View className="flex-row items-center gap-2">
      <SystemPicker {...props} hint={readOnlyHint(readOnly, field?.hint)} invalid={field?.invalid ?? false} disabled={disabled} />
      {onClear && props.value && !disabled ? (
        <VahoPressable onPress={onClear} visualSize={{ height: 16, width: 16 }} accessibilityRole="button" accessibilityLabel={`Quitar ${props.label.toLocaleLowerCase("es")}`}>
          <ThemaIcon name="close" size="sm" tone="muted" />
        </VahoPressable>
      ) : null}
    </View>
  );
}

/** La fila de una fecha o una hora: el nombre a la izquierda y el valor a la derecha; con letra grande, arriba. */
export function PickerRow({ label, description, error, required, disabled, readOnly, ...control }: PickerRowProps & Inner) {
  const large = useFontScale() >= LARGE_TEXT_SCALE;
  return (
    <Field label={label} description={description} error={error} required={required} disabled={disabled} readOnly={readOnly} layout={large ? "stacked" : "row"}>
      <PickerControl label={label} {...control} />
    </Field>
  );
}
