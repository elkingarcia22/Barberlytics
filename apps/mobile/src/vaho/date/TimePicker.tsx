import * as React from "react";

import { formatTime, timeOptions, timeToMinutes } from "@/components/date/timeUtils";
import { Field, useField } from "~/vaho/forms/Field";
import { openSelection } from "~/vaho/selection/selectionStore";
import { SelectTrigger } from "~/vaho/selection/SelectTrigger";
import type { SelectOption } from "~/vaho/selection/selectTypes";

import { DATE_LOCALE } from "./dateText";
import type { PickerRowProps } from "./PickerRow";
import type { ClearableChange } from "./pickerValue";

const DEFAULT_STEP = 30;
const AFTERNOON = "12:00";
const EVENING = "18:00";
const NO_TIME: SelectOption = { value: "", label: "Sin hora" };

/**
 * TimePicker (ola E): un campo que abre la lista de horas en una hoja, ya situada en la elegida. No es
 * la rueda del sistema: esa no tiene paso ni horas bloqueadas, y ajustar 9:10 a 9:15 al soltar sorprende
 * (`docs/movil/piezas/time-picker.md`). El valor es «HH:mm», como en la web.
 */
/** Con `clearable`, la lista suma «Sin hora», que entrega `null`. */
export type TimePickerProps = PickerRowProps & ClearableChange<string> & {
  value: string | null;
  /** Cada cuántos minutos. */
  step?: number;
  min?: string;
  max?: string;
  /** `true` la bloquea; un texto la bloquea y dice por qué («El barbero ya salió»). */
  isTimeDisabled?: (value: string) => boolean | string;
};

type ControlProps = Pick<TimePickerProps, "label" | "value" | "step" | "min" | "max" | "isTimeDisabled"> & ClearableChange<string>;

const partOfDay = (time: string) => (time < AFTERNOON ? "Mañana" : time < EVENING ? "Tarde" : "Noche");

function toOption(time: string, isTimeDisabled: TimePickerProps["isTimeDisabled"]): SelectOption {
  const blocked = isTimeDisabled?.(time) || false;
  return { value: time, label: formatTime(time, DATE_LOCALE), section: partOfDay(time), disabled: Boolean(blocked), detail: typeof blocked === "string" ? blocked : undefined };
}

function TimeControl(props: ControlProps) {
  const { label, value, step = DEFAULT_STEP, min, max, isTimeDisabled, clearable } = props;
  const field = useField();
  const current = timeToMinutes(value) === null ? null : value;
  const open = () => {
    const steps = timeOptions(step, min, max);
    // Una hora guardada fuera del paso (9:10) también está en la lista: si no, parecería perdida.
    const times = current && !steps.includes(current) ? [...steps, current].sort() : steps;
    openSelection(
      {
        title: label,
        mode: "single",
        options: [...(clearable && current ? [NO_TIME] : []), ...times.map((time) => toOption(time, isTimeDisabled))],
        value: current,
        onValueChange: (next) => {
          if (next === NO_TIME.value) {
            if (props.clearable) props.onValueChange(null);
          } else if (next !== current) props.onValueChange(next as string);
        },
        search: false,
        emptyMessage: "No hay horas para elegir",
      },
      "sheet",
    );
  };
  return <SelectTrigger valueLabel={current ? formatTime(current, DATE_LOCALE) : undefined} placeholder="Elige la hora" onPress={open} aria-label={field?.label} />;
}

export function TimePicker({ description, error, required, disabled, readOnly, ...control }: TimePickerProps) {
  return (
    <Field label={control.label} description={description} error={error} required={required} disabled={disabled} readOnly={readOnly}>
      <TimeControl {...control} />
    </Field>
  );
}
