import * as React from "react";

import { clampDay, isDayAllowed } from "./dateLimits";
import { longDate, shortDate } from "./dateText";
import { PickerRow, type PickerRowProps } from "./PickerRow";

/**
 * DatePicker (ola E): una fila con la fecha, que abre el selector del sistema: el compacto de iOS o el
 * diálogo de Material en Android. Vaho pone la etiqueta, la ayuda y el error; el orden de día y mes lo
 * pone el teléfono. Una fecha fuera de `minDate`/`maxDate` se ve vacía, como en la web.
 */
export interface DatePickerProps extends PickerRowProps {
  value: Date | null;
  onChange: (date: Date | undefined) => void;
  minDate?: Date;
  maxDate?: Date;
  /** Cuando la fecha es opcional: un botón para quitarla. */
  clearable?: boolean;
}

export function DatePicker({ value, onChange, minDate, maxDate, clearable = false, ...row }: DatePickerProps) {
  const valid = value && !Number.isNaN(value.getTime()) && isDayAllowed(value, minDate, maxDate) ? value : null;
  return (
    <PickerRow
      {...row}
      value={valid}
      initial={clampDay(new Date(), minDate, maxDate)}
      min={minDate}
      max={maxDate}
      valueText={valid ? shortDate(valid) : undefined}
      valueSpoken={valid ? longDate(valid) : undefined}
      onPick={onChange}
      onClear={clearable ? () => onChange(undefined) : undefined}
    />
  );
}
