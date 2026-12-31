import * as React from "react";
import { View } from "react-native";

import { SelectableRow } from "./SelectableRow";

/**
 * CardSelection (ola C): elegir entre tarjetas con explicación —«Cobro al llegar», «Pago en línea»—.
 * En el teléfono va en una columna (`columns` no aplica) y cada tarjeta es una SelectableRow.
 * También cubre `option-tile`, `radio-card-group` y `checkbox-card-group` con `mode`.
 */
export interface CardOption {
  value: string;
  label: string;
  description?: string;
  leading?: React.ReactNode;
  disabled?: boolean;
}

type Single = { mode?: "single"; value: string | null; onValueChange: (value: string) => void };
type Multiple = { mode: "multiple"; value: readonly string[]; onValueChange: (value: string[]) => void };

export type CardSelectionProps = (Single | Multiple) & {
  options: readonly CardOption[];
  disabled?: boolean;
  "aria-label": string;
};

export function CardSelection(props: CardSelectionProps) {
  const isChecked = (v: string) => (props.mode === "multiple" ? props.value.includes(v) : props.value === v);
  const press = (v: string) => {
    if (props.mode === "multiple") props.onValueChange(props.value.includes(v) ? props.value.filter((x) => x !== v) : [...props.value, v]);
    else props.onValueChange(v);
  };
  return (
    <View accessibilityRole={props.mode === "multiple" ? undefined : "radiogroup"} accessibilityLabel={props["aria-label"]} className="gap-2">
      {props.options.map((option) => (
        <SelectableRow
          key={option.value}
          role={props.mode === "multiple" ? "checkbox" : "radio"}
          checked={isChecked(option.value)}
          label={option.label}
          description={option.description}
          leading={option.leading}
          disabled={props.disabled || option.disabled}
          onPress={() => press(option.value)}
        />
      ))}
    </View>
  );
}
