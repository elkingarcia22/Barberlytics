import * as React from "react";

import { formatTime, timeOptions, timeToMinutes } from "@/components/date/timeUtils";
import { Field, useField } from "~/vaho/forms/Field";
import { openSelection } from "~/vaho/selection/selectionStore";
import { SelectTrigger } from "~/vaho/selection/SelectTrigger";
import type { SelectOption } from "~/vaho/selection/selectTypes";

import { DATE_LOCALE } from "./dateText";
import type { PickerRowProps } from "./PickerRow";

const DEFAULT_STEP = 30;
const AFTERNOON = "12:00";
const EVENING = "18:00";
const NO_TIME: SelectOption = { value: "", label: "Sin hora" };

/**
 * TimePicker (ola E): un campo que abre la lista de horas en una hoja, ya situada en la elegida. No es
 * la rueda del sistema: esa no tiene paso ni horas bloqueadas, y ajustar 9:10 a 9:15 al soltar sorprende
 * (`docs/movil/piezas/time-picker.md`). El valor es «HH:mm», como en la web.
 */
export interface TimePickerProps extends PickerRowProps {
  value: string | null;
  onChange: (value: string) => void;
  /** Cada cuántos minutos. */
  step?: number;
  min?: string;
  max?: string;
  /** `true` la bloquea; un texto la bloquea y dice por qué («El barbero ya salió»). */
  isTimeDisabled?: (value: string) => boolean | string;
  /** Cuando la hora es opcional: suma «Sin hora» a la lista, que devuelve «». */
  clearable?: boolean;
}

type ControlProps = Omit<TimePickerProps, "description" | "error" | "required" | "disabled">;

const partOfDay = (time: string) => (time < AFTERNOON ? "Mañana" : time < EVENING ? "Tarde" : "Noche");

function toOption(time: string, isTimeDisabled: TimePickerProps["isTimeDisabled"]): SelectOption {
  const blocked = isTimeDisabled?.(time) || false;
  return { value: time, label: formatTime(time, DATE_LOCALE), section: partOfDay(time), disabled: Boolean(blocked), detail: typeof blocked === "string" ? blocked : undefined };
}

function TimeControl({ label, value, onChange, step = DEFAULT_STEP, min, max, isTimeDisabled, clearable }: ControlProps) {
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
        onChange: (next) => next !== current && onChange(next as string),
        search: false,
        emptyMessage: "No hay horas para elegir",
      },
      "sheet",
    );
  };
  return <SelectTrigger valueLabel={current ? formatTime(current, DATE_LOCALE) : undefined} placeholder="Elige la hora" onPress={open} accessibilityLabel={field?.label} />;
}

export function TimePicker({ description, error, required, disabled, ...control }: TimePickerProps) {
  return (
    <Field label={control.label} description={description} error={error} required={required} disabled={disabled}>
      <TimeControl {...control} />
    </Field>
  );
}
