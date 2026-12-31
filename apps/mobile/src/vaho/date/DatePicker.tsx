import * as React from "react";

import { clampDay, isDayAllowed } from "./dateLimits";
import { longDate, shortDate } from "./dateText";
import { PickerRow, type PickerRowProps } from "./PickerRow";
import type { ClearableChange } from "./pickerValue";

/**
 * DatePicker (ola E): una fila con la fecha, que abre el selector del sistema: el compacto de iOS o el
 * diálogo de Material en Android. Vaho pone la etiqueta, la ayuda y el error; el orden de día y mes lo
 * pone el teléfono. Una fecha fuera de `minDate`/`maxDate` se ve vacía, como en la web.
 */
/** Con `clearable`, un botón quita la fecha y llega `null`. */
export type DatePickerProps = PickerRowProps & ClearableChange<Date> & {
  value: Date | null;
  minDate?: Date;
  maxDate?: Date;
};

export function DatePicker(props: DatePickerProps) {
  const { value, minDate, maxDate, label, description, error, required, disabled, readOnly } = props;
  const valid = value && !Number.isNaN(value.getTime()) && isDayAllowed(value, minDate, maxDate) ? value : null;
  return (
    <PickerRow
      label={label}
      description={description}
      error={error}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      value={valid}
      initial={clampDay(new Date(), minDate, maxDate)}
      min={minDate}
      max={maxDate}
      valueText={valid ? shortDate(valid) : undefined}
      valueSpoken={valid ? longDate(valid) : undefined}
      onPick={props.onValueChange}
      onClear={props.clearable ? () => props.onValueChange(null) : undefined}
    />
  );
}
