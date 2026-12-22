import { addDays, startOfDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { toIsoDate } from "@/components/date/periodRange";
import { Badge, Card } from "~/vaho/data-display";
import { DatePicker, DateRangePicker, PeriodNavigator, PeriodStepper, PeriodSwipe, TimePicker, type DateRange, type PeriodGranularity } from "~/vaho/date";
import { longDate, shortDate } from "~/vaho/date/dateText";
import { Button } from "~/vaho/primitives";
import { DayStrip, TimeSlotGroups, TimeSlotPicker } from "~/vaho/scheduling";
import { Text } from "~/vaho/typography";

const SUNDAY = 0;
const LUNCH_HOUR = 13;
const isSunday = (day: Date) => day.getDay() === SUNDAY;
const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase("es") + text.slice(1);
const today = () => startOfDay(new Date());

function DatePickerDemo() {
  const [block, setBlock] = React.useState<Date | null>(null);
  const [until, setUntil] = React.useState<Date | null>(addDays(today(), 5));
  return (
    <View className="gap-4">
      <DatePicker label="Fecha del bloqueo" required value={block} onChange={(date) => setBlock(date ?? null)} minDate={today()} error={block ? undefined : "Elige la fecha del bloqueo"} />
      <DatePicker label="Repetir hasta" description="Si la quitas, se repite siempre" value={until} onChange={(date) => setUntil(date ?? null)} minDate={today()} clearable />
      <DatePicker label="Fecha de ingreso" value={new Date(2024, 2, 11)} onChange={() => undefined} disabled />
    </View>
  );
}

function TimePickerDemo() {
  const [start, setStart] = React.useState<string | null>("09:00");
  const [end, setEnd] = React.useState<string | null>(null);
  return (
    <View className="gap-4">
      <TimePicker label="Empieza" value={start} onChange={setStart} min="08:00" max="20:00" />
      <TimePicker label="Termina" description="Cada 15 minutos" step={15} value={end} onChange={setEnd} clearable isTimeDisabled={(time) => (start && time <= start ? "Elige una hora después de la de inicio" : false)} />
    </View>
  );
}

const PRESETS = [
  { id: "week", label: "Esta semana" },
  { id: "month", label: "Este mes" },
  { id: "quarter", label: "Trimestre" },
];

function DateRangePickerDemo() {
  const [preset, setPreset] = React.useState<string | null>("month");
  const [range, setRange] = React.useState<DateRange | null>(null);
  const [vacation, setVacation] = React.useState<DateRange | null>(null);
  return (
    <View className="gap-section">
      <DateRangePicker
        label="Periodo"
        presets={PRESETS}
        preset={preset}
        onPresetChange={(id) => {
          setPreset(id);
          setRange(null);
        }}
        value={range}
        onChange={(next) => {
          setPreset(null);
          setRange(next ?? null);
        }}
      />
      <DateRangePicker variant="field" label="Vacaciones" description="Los días que el barbero no atiende" value={vacation} onChange={(next) => setVacation(next ?? null)} minDate={today()} />
    </View>
  );
}

function PeriodStepperDemo() {
  const [day, setDay] = React.useState(today);
  const isToday = toIsoDate(day) === toIsoDate(new Date());
  const step = (direction: 1 | -1) => setDay((current) => addDays(current, direction));
  return (
    <View className="gap-4">
      <PeriodStepper
        label={capitalize(longDate(day))}
        badge={isSunday(day) ? <Badge variant="secondary">Cerrado</Badge> : undefined}
        onStep={step}
        previousLabel="Día anterior"
        nextLabel="Día siguiente"
        picker={{ selected: day, onSelect: setDay, ariaLabel: "Ir a una fecha" }}
        today={isToday ? undefined : { label: "Hoy", onSelect: () => setDay(today()) }}
      />
      <PeriodSwipe onStep={step}>
        <Card>
          <Text weight="semibold">{shortDate(day)}</Text>
          <Text tone="muted">Desliza esta tarjeta para cambiar de día.</Text>
        </Card>
      </PeriodSwipe>
    </View>
  );
}

function PeriodNavigatorDemo() {
  const [granularity, setGranularity] = React.useState<PeriodGranularity>("week");
  const [date, setDate] = React.useState(today);
  return <PeriodNavigator granularity={granularity} onGranularityChange={setGranularity} date={date} onDateChange={setDate} />;
}

function DayStripDemo() {
  const [day, setDay] = React.useState(today);
  const [marked] = React.useState(() => new Set([1, 3, 4].map((offset) => toIsoDate(addDays(today(), offset)))));
  return (
    <View className="gap-4">
      <DayStrip first={today()} count={21} value={day} onChange={setDay} marked={marked} isDayDisabled={isSunday} />
      <Text tone="muted">{longDate(day)}</Text>
    </View>
  );
}

const SLOTS = [
  { id: "morning", label: "Mañana", times: [["09:00", "9:00 a. m."], ["09:30", "9:30 a. m."], ["10:30", "10:30 a. m."]] },
  { id: "afternoon", label: "Tarde", times: [["14:00", "2:00 p. m."], ["15:30", "3:30 p. m."]] },
] as const;

function TimeSlotGroupsDemo() {
  const [time, setTime] = React.useState("09:30");
  return (
    <TimeSlotGroups
      onPick={setTime}
      groups={SLOTS.map(({ id, label, times }) => ({ id, label, options: times.map(([value, text]) => ({ time: value, label: text, selected: value === time, disabled: value === "14:00" })) }))}
    />
  );
}

function TimeSlotPickerDemo() {
  const [value, setValue] = React.useState<Date | null>(null);
  const [day, setDay] = React.useState(() => (isSunday(new Date()) ? addDays(today(), 1) : today()));
  return (
    <TimeSlotPicker
      value={value}
      onChange={setValue}
      day={day}
      onDayChange={setDay}
      startHour={9}
      endHour={19}
      isDayDisabled={isSunday}
      isSlotDisabled={(date) => date < new Date() || date.getHours() === LUNCH_HOUR}
      hideUnavailable
      emptyDay={
        <View className="gap-3">
          <Text tone="muted">Este día ya no tiene horas libres.</Text>
          <Button variant="outline" onPress={() => setDay(addDays(day, isSunday(addDays(day, 1)) ? 2 : 1))}>
            Ver el siguiente día
          </Button>
        </View>
      }
    />
  );
}

export const DATE_DEMOS = {
  "date-picker": { title: "DatePicker", Demo: DatePickerDemo },
  "time-picker": { title: "TimePicker", Demo: TimePickerDemo },
  "date-range-picker": { title: "DateRangePicker", Demo: DateRangePickerDemo },
  "period-stepper": { title: "PeriodStepper", Demo: PeriodStepperDemo },
  "period-navigator": { title: "PeriodNavigator", Demo: PeriodNavigatorDemo },
  "day-strip": { title: "DayStrip", Demo: DayStripDemo },
  "time-slot-groups": { title: "TimeSlotGroups", Demo: TimeSlotGroupsDemo },
  "time-slot-picker": { title: "TimeSlotPicker", Demo: TimeSlotPickerDemo },
};
