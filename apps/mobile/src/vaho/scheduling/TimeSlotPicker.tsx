import { isSameDay, startOfDay } from "date-fns";
import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import { minutesToTime, timeToMinutes } from "@/components/date/timeUtils";
import { atMinutes, formatClock, minutesOfDay, slotMinutes } from "@/components/scheduling/scheduleUtils";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { Skeleton } from "~/vaho/feedback";
import { Text } from "~/vaho/typography";

import { DayStrip } from "./DayStrip";
import { TimeSlotGroups } from "./TimeSlotGroups";

const LOADING_CHIPS = 8;
/** Dónde acaba cada franja, en horas. */
const PARTS = [
  { id: "morning", label: "Mañana", until: 12 },
  { id: "afternoon", label: "Tarde", until: 18 },
  { id: "evening", label: "Noche", until: 24 },
] as const;

/**
 * TimeSlotPicker (ola E): el día en una tira y, debajo, sus horas por franja. La misma API de la web, sin
 * `size` ni `locale`. Al cambiar de día se dice cuántas horas hay.
 */
export interface TimeSlotPickerProps {
  value: Date | null;
  onValueChange: (date: Date) => void;
  startDate?: Date;
  daysCount?: number;
  startHour?: number;
  endHour?: number;
  slotMinutes?: number;
  isSlotDisabled?: (date: Date) => boolean;
  /** El día marcado, si lo lleva la pantalla (para pedir su disponibilidad). */
  day?: Date;
  onDayChange?: (day: Date) => void;
  isDayDisabled?: (day: Date) => boolean;
  /** Solo las horas libres: lo que ve un cliente. */
  hideUnavailable?: boolean;
  /** Lo que sale si el día no tiene ninguna hora libre. */
  emptyDay?: React.ReactNode;
  loading?: boolean;
}

export function TimeSlotPicker({
  value,
  onValueChange,
  startDate,
  daysCount = 28,
  startHour = 8,
  endHour = 24,
  slotMinutes: step = 30,
  isSlotDisabled,
  day: controlledDay,
  onDayChange,
  isDayDisabled,
  hideUnavailable = false,
  emptyDay,
  loading = false,
}: TimeSlotPickerProps) {
  const first = startOfDay(startDate ?? new Date());
  const [ownDay, setOwnDay] = React.useState(() => (value ? startOfDay(value) : first));
  const day = controlledDay ? startOfDay(controlledDay) : ownDay;
  const picked = value && isSameDay(value, day) ? minutesOfDay(value) : null;

  const slots = slotMinutes(startHour, endHour, step).map((minute) => {
    const date = atMinutes(day, minute);
    return { minute, time: minutesToTime(minute), label: formatClock(date, DATE_LOCALE), selected: minute === picked, disabled: Boolean(isSlotDisabled?.(date)) };
  });
  const free = slots.filter((slot) => !slot.disabled).length;
  const visible = hideUnavailable ? slots.filter((slot) => !slot.disabled || slot.selected) : slots;
  const groups = PARTS.map(({ id, label, until }, index) => {
    const from = (PARTS[index - 1]?.until ?? 0) * 60;
    return { id, label, options: visible.filter((slot) => slot.minute >= from && slot.minute < until * 60) };
  });

  // Las horas cambian debajo de lo que se tocó: se dice cuántas hay, una vez por día y con ellas cargadas.
  const dayTime = day.getTime();
  const announced = React.useRef(dayTime);
  React.useEffect(() => {
    if (loading || announced.current === dayTime) return;
    announced.current = dayTime;
    AccessibilityInfo.announceForAccessibility(free === 0 ? "Sin horas libres" : `${free} ${free === 1 ? "hora libre" : "horas libres"}`);
  }, [dayTime, free, loading]);

  return (
    <View className="gap-5">
      <DayStrip
        first={first}
        count={daysCount}
        value={day}
        isDayDisabled={isDayDisabled}
        onValueChange={(next) => {
          setOwnDay(next);
          onDayChange?.(next);
        }}
      />
      {loading ? (
        <View className="flex-row flex-wrap gap-2" accessible accessibilityLabel="Cargando las horas">
          {Array.from({ length: LOADING_CHIPS }, (_, index) => (
            <Skeleton key={index} width={88} height={44} className="rounded-full" />
          ))}
        </View>
      ) : free === 0 && picked === null ? (
        (emptyDay ?? <Text tone="muted">Sin horas libres este día.</Text>)
      ) : (
        <TimeSlotGroups groups={groups} onPick={(time) => onValueChange(atMinutes(day, timeToMinutes(time) ?? 0))} />
      )}
    </View>
  );
}
