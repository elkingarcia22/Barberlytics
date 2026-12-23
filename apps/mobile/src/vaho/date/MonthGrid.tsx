import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { isDayAllowed } from "./dateLimits";
import { longDate } from "./dateText";
import { monthTitle, monthWeeks, sameDay, shiftMonth, WEEKDAY_INITIALS } from "./monthDays";

interface MonthGridProps {
  value: Date | null;
  /** El mes que se ve al abrir sin valor. */
  initial: Date;
  min?: Date;
  max?: Date;
  onPick: (date: Date) => void;
}

const DAY_SIZE = 40;

/**
 * El mes de Vaho, para Expo web y la doc: allí no hay calendario del sistema y el del navegador sale con
 * los colores de Chrome. En el teléfono no se usa: iOS y Android pintan el suyo.
 */
export function MonthGrid({ value, initial, min, max, onPick }: MonthGridProps) {
  const [month, setMonth] = React.useState(() => shiftMonth(value ?? initial, 0));
  const today = new Date();
  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const lastOfPrevious = new Date(month.getFullYear(), month.getMonth(), 0);
  return (
    <View style={{ width: DAY_SIZE * 7 }} className="gap-1">
      <View className="flex-row items-center justify-between">
        <Button variant="ghost" size="icon-sm" aria-label="Mes anterior" disabled={!isDayAllowed(lastOfPrevious, min)} onPress={() => setMonth(previous)}>
          <ThemaIcon name="chevronLeft" size="sm" />
        </Button>
        <Text weight="semibold" size="sm" aria-live="polite">
          {monthTitle(month)}
        </Text>
        <Button variant="ghost" size="icon-sm" aria-label="Mes siguiente" disabled={!isDayAllowed(next, undefined, max)} onPress={() => setMonth(next)}>
          <ThemaIcon name="chevronRight" size="sm" />
        </Button>
      </View>
      <View className="flex-row" aria-hidden>
        {WEEKDAY_INITIALS.map((initialLetter) => (
          <View key={initialLetter} style={{ width: DAY_SIZE }} className="items-center py-1">
            <Text size="xs" tone="muted">
              {initialLetter}
            </Text>
          </View>
        ))}
      </View>
      {monthWeeks(month).map((week) => (
        <View key={week[0].getTime()} className="flex-row">
          {week.map((day) => (
            <DayCell
              key={day.getTime()}
              day={day}
              isOutside={day.getMonth() !== month.getMonth()}
              isSelected={value !== null && sameDay(day, value)}
              isToday={sameDay(day, today)}
              disabled={!isDayAllowed(day, min, max)}
              onPick={onPick}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

interface DayCellProps {
  day: Date;
  isOutside: boolean;
  isSelected: boolean;
  isToday: boolean;
  disabled: boolean;
  onPick: (date: Date) => void;
}

function DayCell({ day, isOutside, isSelected, isToday, disabled, onPick }: DayCellProps) {
  // Los días del mes vecino solo guardan el sitio: repetirlos aquí confunde cuál es cuál.
  if (isOutside) return <View style={{ width: DAY_SIZE, height: DAY_SIZE }} />;
  return (
    <VahoPressable
      onPress={() => onPick(day)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={isToday ? `${longDate(day)}, hoy` : longDate(day)}
      accessibilityState={{ selected: isSelected, disabled }}
      style={{ width: DAY_SIZE, height: DAY_SIZE }}
      pressedClassName="active:bg-muted"
      className={cn("items-center justify-center rounded-lg", isSelected ? "bg-primary" : isToday && "border border-primary", disabled && "opacity-35")}
    >
      <Text tabular size="sm" weight={isSelected || isToday ? "semibold" : undefined} className={isSelected ? "text-primary-foreground" : undefined}>
        {day.getDate()}
      </Text>
    </VahoPressable>
  );
}
