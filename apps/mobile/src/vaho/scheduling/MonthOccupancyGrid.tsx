import { addDays, endOfMonth, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { toIsoDate } from "@/components/date/periodRange";
import { Badge } from "~/vaho/data-display";
import { longDate, shortWeekday } from "~/vaho/date/dateText";
import { PeriodSwipe } from "~/vaho/date/PeriodSwipe";
import { LoadingRegion, Progress, Skeleton } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { Button, VahoPressable } from "~/vaho/primitives";
import { LARGE_TEXT_SCALE, MAX_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * MonthOccupancyGrid: cuánto de la jornada está reservado, día por día (ola E). En la celda caben el
 * número y el porcentaje; la barra, las citas y la marca van en la franja del día elegido, con «Ver el
 * día». Deslizar de lado cambia de mes; las flechas del `PeriodStepper` son su alternativa.
 */
export interface MonthOccupancyDay {
  date: Date;
  /** 0–1 de la jornada reservada; `null` si no trabaja ese día. */
  occupancy: number | null;
  count: number;
  /** Algo que saber de ese día: «Día pesado». Un punto en la celda y su texto en la franja. */
  marker?: string;
  /** Otra cifra en lugar del porcentaje: cuántas citas cumplen un filtro. `spoken` la dice entera y `empty` la atenúa. */
  figure?: { value: string; share: number | null; spoken: string; empty?: boolean };
}

export interface MonthOccupancyGridProps {
  month: Date;
  days: readonly MonthOccupancyDay[];
  selected?: Date | null;
  onSelectDay: (date: Date) => void;
  /** El botón de la franja: ir a ese día en la agenda. */
  onOpenDay?: (date: Date) => void;
  /** Deslizar de lado: el mes anterior (-1) o el siguiente (1). */
  onStep?: (direction: 1 | -1) => void;
  today?: Date;
  loading?: boolean;
  /** Llena el alto que sobra y va de borde a borde: las semanas se lo reparten. */
  fill?: boolean;
}

const MONDAY = 1 as const;
const WEEK = 7;
const BUSY_FROM = 80;
const FULL_FROM = 100;
const ROW = "min-h-14";

/** Las semanas que tocan el mes, de lunes a domingo. */
export function monthWeeks(month: Date): Date[][] {
  const start = startOfWeek(startOfMonth(month), { weekStartsOn: MONDAY });
  const end = endOfMonth(month);
  const weeks: Date[][] = [];
  for (let first = start; first <= end; first = addDays(first, WEEK)) weeks.push(Array.from({ length: WEEK }, (_, index) => addDays(first, index)));
  return weeks;
}

const appointments = (count: number) => (count === 0 ? "sin citas" : count === 1 ? `${count} cita` : `${count} citas`);
const percentOf = (day: MonthOccupancyDay | undefined) => (day?.occupancy == null ? null : Math.round(day.occupancy * 100));
const fullness = (percent: number) => (percent >= FULL_FROM ? "lleno" : percent >= BUSY_FROM ? "casi lleno" : null);

function spokenDay(date: Date, day: MonthOccupancyDay | undefined): string {
  if (!day) return longDate(date);
  if (day.figure) return [longDate(date), day.figure.spoken, day.marker].filter(Boolean).join(", ");
  const percent = percentOf(day);
  if (percent === null) return [longDate(date), "no trabaja", day.marker].filter(Boolean).join(", ");
  return [longDate(date), `${percent} % ocupado`, fullness(percent), appointments(day.count), day.marker].filter(Boolean).join(", ");
}

export function MonthOccupancyGrid({ month, days, selected, onSelectDay, onOpenDay, onStep, today, loading = false, fill = false }: MonthOccupancyGridProps) {
  const weeks = monthWeeks(month);
  const byDay = new Map(days.map((day) => [toIsoDate(day.date), day]));
  const largeText = useFontScale() >= LARGE_TEXT_SCALE;
  const now = today ?? new Date();
  const shown = selected && isSameMonth(selected, month) ? selected : null;

  const header = (
    <View className="flex-row border-b border-border/60 bg-surface-subtle" aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {weeks[0].map((date) => (
        <Text key={date.toISOString()} size="xs" weight="semibold" tone="secondary" maxScale={MAX_SCALE.chrome} numberOfLines={1} className="flex-1 py-2 text-center capitalize">
          {shortWeekday(date)}
        </Text>
      ))}
    </View>
  );
  const cells = weeks.map((week) => (
    <View key={week[0].toISOString()} className={cn("flex-row", fill && "grow border-b border-border/60")}>
      {week.map((date) =>
        !isSameMonth(date, month) ? (
          <View key={date.toISOString()} className={cn("flex-1", ROW, fill && "m-0.5")} />
        ) : (
          <DayCell key={date.toISOString()} date={date} day={byDay.get(toIsoDate(date))} selected={Boolean(shown && isSameDay(date, shown))} isToday={isSameDay(date, now)} showPercent={!largeText} withBar={fill} onPress={() => onSelectDay(date)} />
        ),
      )}
    </View>
  ));
  const grid = (
    <View className={cn("overflow-hidden border-border/60 bg-card", fill ? "grow border-t" : "rounded-2xl border")}>
      {header}
      <View className={fill ? "grow" : "p-1"}>{cells}</View>
    </View>
  );

  if (loading) {
    return (
      <LoadingRegion className="overflow-hidden rounded-2xl border border-border/60 bg-card">
        {header}
        <View className="p-1">
          {weeks.map((week) => (
            <View key={week[0].toISOString()} className={cn("flex-row items-center", ROW)}>
              {week.map((date) => (
                <View key={date.toISOString()} className="flex-1 items-center">
                  <Skeleton circle height={28} />
                </View>
              ))}
            </View>
          ))}
        </View>
      </LoadingRegion>
    );
  }
  return (
    <View className={cn("gap-3", fill && "grow")}>
      {onStep ? <PeriodSwipe fill={fill} onStep={onStep}>{grid}</PeriodSwipe> : grid}
      {shown ? <DayBand inset={fill} date={shown} day={byDay.get(toIsoDate(shown))} onOpen={onOpenDay ? () => onOpenDay(shown) : undefined} /> : null}
    </View>
  );
}

interface DayCellProps {
  date: Date;
  day: MonthOccupancyDay | undefined;
  selected: boolean;
  isToday: boolean;
  /** Con letra grande no cabe: el porcentaje queda en la franja. */
  showPercent: boolean;
  /** Con alto de sobra, la barra de cuánto lleva. */
  withBar: boolean;
  onPress: () => void;
}

/** Cuanto más lleno, más intensa la ficha, como en la web. Contar un filtro no avisa en naranja. */
const tileTone = (percent: number, warns: boolean): string => (warns && percent >= BUSY_FROM ? "bg-warning/20" : percent >= 60 ? "bg-primary/25" : percent >= 40 ? "bg-primary/15" : "bg-primary/5");

function DayCell({ date, day, selected, isToday, showPercent, withBar, onPress }: DayCellProps) {
  const percent = percentOf(day);
  const figure = day?.figure;
  const off = !day || (percent === null && !figure);
  const share = figure ? figure.share : (day?.occupancy ?? null);
  return (
    <VahoPressable
      onPress={() => {
        if (selected) return;
        haptic("selection");
        onPress();
      }}
      accessibilityRole="button"
      aria-selected={selected}
      accessibilityState={{ selected }}
      accessibilityLabel={[isToday ? "Hoy" : null, spokenDay(date, day)].filter(Boolean).join(", ")}
      pressedClassName="active:bg-muted"
      className={cn("flex-1 items-center rounded-xl", withBar ? "m-0.5 gap-0.5 px-0.5 py-1" : "gap-0.5 py-1.5", ROW, selected && "bg-primary/10")}
    >
      <View className={cn("h-7 min-w-7 items-center justify-center rounded-full px-1", isToday && "bg-primary")}>
        {/* NativeWind en web no repinta el color al cambiar la clase: la key lo remonta. */}
        <Text key={`${isToday}-${off}`} size="sm" weight={isToday || selected ? "semibold" : "normal"} tabular maxScale={MAX_SCALE.chrome} className={isToday ? "text-primary-foreground" : off ? "text-text-muted" : "text-text-primary"}>
          {format(date, "d")}
        </Text>
      </View>
      <View className={cn("items-center justify-center", withBar && "w-full grow gap-1 rounded-lg px-1.5 py-1", withBar && share !== null && !figure?.empty && tileTone(Math.round(share * 100), !figure))}>
        {showPercent && figure ? (
          <Text key={figure.empty ? "vacio" : "con"} weight={figure.empty ? "normal" : "semibold"} tabular maxScale={MAX_SCALE.chrome} numberOfLines={1} className={figure.empty ? "text-text-muted" : "text-text-primary"}>
            {figure.value}
          </Text>
        ) : showPercent && percent !== null ? (
          <Text size="xs" tabular weight={percent >= BUSY_FROM || withBar ? "semibold" : "normal"} maxScale={MAX_SCALE.chrome} numberOfLines={1} className={percent >= BUSY_FROM ? "text-warning-text" : withBar ? "text-text-primary" : "text-text-muted"}>
            {percent}%
          </Text>
        ) : null}
        {withBar && share !== null && !figure?.empty ? (
          <View className="w-full">
            <Progress value={Math.round(share * 100)} className="h-1" />
          </View>
        ) : null}
      </View>
      {day?.marker ? <View className="absolute right-1 top-1.5 h-1.5 w-1.5 rounded-full bg-warning" /> : null}
    </VahoPressable>
  );
}

function DayBand({ date, day, onOpen, inset = false }: { date: Date; day: MonthOccupancyDay | undefined; onOpen?: () => void; inset?: boolean }) {
  const percent = percentOf(day);
  const state = percent === null ? null : fullness(percent);
  const figure = day?.figure;
  const detail = figure ? figure.spoken.charAt(0).toLocaleUpperCase("es") + figure.spoken.slice(1) : percent === null ? (day ? "No trabaja" : "Sin datos de este día") : `${percent} % ocupado${state ? `, ${state}` : ""} · ${appointments(day?.count ?? 0)}`;
  const title = longDate(date);
  return (
    <View className={cn("gap-3 rounded-2xl border border-border/60 bg-card p-4", inset && "mx-page")}>
      <View className="gap-1" accessible accessibilityLiveRegion="polite" accessibilityLabel={[title, detail, day?.marker].filter(Boolean).join(". ")}>
        <View className="flex-row flex-wrap items-center gap-2">
          <Text weight="semibold" className="shrink">
            {title.charAt(0).toLocaleUpperCase("es") + title.slice(1)}
          </Text>
          {day?.marker ? <Badge variant="warning">{day.marker}</Badge> : null}
        </View>
        <Text size="sm" tone="muted" tabular>
          {detail}
        </Text>
      </View>
      {percent === null || figure ? null : <Progress value={percent} label={`${percent} % ocupado`} />}
      {onOpen ? (
        <Button variant="outline" onPress={onOpen}>
          Ver el día
        </Button>
      ) : null}
    </View>
  );
}
