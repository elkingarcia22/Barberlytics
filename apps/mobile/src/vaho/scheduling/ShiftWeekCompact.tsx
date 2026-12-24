import { isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { toIsoDate } from "@/components/date/periodRange";
import type { ShiftDay, ShiftRow } from "@/components/scheduling/scheduleTypes";
import { atMinutes, formatClock, parseClock } from "@/components/scheduling/scheduleUtils";
import { Avatar } from "~/vaho/data-display";
import { DATE_LOCALE, longDate } from "~/vaho/date/dateText";
import { Alert, LoadingRegion, SkeletonRow } from "~/vaho/feedback";
import { ListItem, ListSection } from "~/vaho/lists";
import { Text } from "~/vaho/typography";

import { DayStrip } from "./DayStrip";

/**
 * ShiftWeekCompact: quién trabaja cada día (ola E). La semana entera no cabe en 375 pt con cuadros que se
 * puedan tocar: arriba van los días y debajo, una fila por persona con sus horas. Tocarla abre su turno.
 */
export type { ShiftDay, ShiftRow };

export interface ShiftWeekCompactProps {
  /** Los días seguidos de la semana. */
  days: readonly Date[];
  rows: readonly ShiftRow[];
  /** El día que se mira. Sin él, la pieza lo lleva sola y abre en hoy. */
  day?: Date;
  onDayChange?: (day: Date) => void;
  today?: Date;
  /** Cómo se dice el turno. Sin él: «9:00 a. m. a 6:00 p. m.» o «No trabaja». */
  cellValue?: (day: ShiftDay) => string;
  onSelect: (row: ShiftRow, day: ShiftDay) => void;
  isDisabled?: (row: ShiftRow) => boolean;
  /** Un cierre o un festivo: se cuenta sobre la lista y marca el día en la tira. */
  dayNote?: (date: Date) => { name?: string; closed?: boolean } | undefined;
  loading?: boolean;
}

/** «9:00 a. m. a 6:00 p. m.», o que ese día no trabaja. */
export function shiftText({ date, range }: ShiftDay): string {
  if (!range) return "No trabaja";
  const clock = (value: string) => formatClock(atMinutes(date, parseClock(value)), DATE_LOCALE);
  return `${clock(range.start)} a ${clock(range.end)}`;
}

const SKELETON_ROWS = 4;

export function ShiftWeekCompact({ days, rows, day: dayProp, onDayChange, today, cellValue = shiftText, onSelect, isDisabled, dayNote, loading = false }: ShiftWeekCompactProps) {
  const now = today ?? new Date();
  const [inner, setInner] = React.useState(() => days.find((date) => isSameDay(date, now)) ?? days[0]);
  const picked = dayProp ?? inner;
  // Al pasar de semana, el día que se miraba ya no está: se abre el primero.
  const current = days.find((date) => isSameDay(date, picked)) ?? days[0];
  const change = (next: Date) => {
    if (!dayProp) setInner(next);
    onDayChange?.(next);
  };
  if (!current) return null;
  const note = dayNote?.(current);
  const noted = new Set(days.filter((date) => dayNote?.(date)).map(toIsoDate));

  return (
    <View className="gap-4">
      <DayStrip first={days[0]} count={days.length} value={current} onChange={change} marked={noted} markedLabel="cierre o festivo" ariaLabel="Día de la semana" />
      {note ? (
        <Alert tone={note.closed ? "warning" : "info"} title={note.name ?? (note.closed ? "Cerrado" : "Festivo")}>
          {note.closed ? "La sucursal no abre este día." : "La sucursal abre este día."}
        </Alert>
      ) : null}
      {loading ? (
        <LoadingRegion className="rounded-2xl border border-border/60 bg-card px-card">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <SkeletonRow key={index} />
          ))}
        </LoadingRegion>
      ) : rows.length === 0 ? (
        <Text tone="muted">Todavía no hay nadie en el equipo.</Text>
      ) : (
        <ListSection title={longDate(current)}>
          {rows.map((row) => {
            const shift = row.days.find((item) => isSameDay(item.date, current)) ?? { date: current, range: null };
            const disabled = isDisabled?.(row) ?? false;
            const text = cellValue(shift);
            const changed = shift.overridden ? "cambiado solo este día" : null;
            return (
              <ListItem
                key={row.id}
                leading={<Avatar name={row.name} src={row.avatarUrl} />}
                title={row.name}
                description={changed ? `${text}\n${changed.charAt(0).toUpperCase()}${changed.slice(1)}` : text}
                descriptionLines={2}
                accessory={disabled ? "none" : "chevron"}
                onPress={disabled ? undefined : () => onSelect(row, shift)}
                accessibilityLabel={[row.name, longDate(current), text, changed].filter(Boolean).join(", ")}
              />
            );
          })}
        </ListSection>
      )}
    </View>
  );
}
