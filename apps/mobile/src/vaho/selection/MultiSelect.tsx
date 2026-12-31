import * as React from "react";

import { useField } from "~/vaho/forms/Field";
import { openSelection } from "./selectionStore";
import { SelectTrigger } from "./SelectTrigger";
import type { SelectOption } from "./selectTypes";

/**
 * MultiSelect: elegir varias (ola C). El menú del sistema no sirve para varias, así que siempre es la
 * pantalla de selección con casillas y «Listo (N)». El campo muestra un resumen, no chips: en un
 * teléfono los chips empujan el formulario.
 */
export interface MultiSelectProps<T extends string = string> {
  options: readonly SelectOption<T>[];
  value: readonly T[];
  onValueChange: (value: T[]) => void;
  placeholder?: string;
  title?: string;
  /** «3 sucursales». Por defecto, los dos primeros nombres y «+N». */
  summary?: (selected: readonly SelectOption<T>[]) => string;
  /** Lo que dice cuando están todas: «Todas las sucursales». */
  allLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-label"?: string;
  inSheet?: boolean;
  className?: string;
}

function defaultSummary(selected: readonly SelectOption[]): string {
  const names = selected.slice(0, 2).map((o) => o.label).join(", ");
  return selected.length > 2 ? `${names} +${selected.length - 2}` : names;
}

export function MultiSelect<T extends string = string>({
  options,
  value,
  onValueChange,
  placeholder = "Elige una o varias",
  title,
  summary = defaultSummary,
  allLabel,
  disabled,
  readOnly,
  "aria-label": ariaLabel,
  inSheet,
  className,
}: MultiSelectProps<T>) {
  const field = useField();
  const selected = options.filter((o) => value.includes(o.value));
  const label =
    selected.length === 0 ? undefined : allLabel && selected.length === options.length ? allLabel : summary(selected);

  return (
    <SelectTrigger
      valueLabel={label}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      aria-label={ariaLabel}
      className={className}
      onPress={() =>
        openSelection(
          {
            title: title ?? field?.label?.replace(/, obligatorio$/, "") ?? ariaLabel ?? placeholder,
            mode: "multiple",
            options,
            value,
            onValueChange: (next) => onValueChange(next as T[]),
          },
          inSheet ? "sheet" : "push",
        )
      }
    />
  );
}
