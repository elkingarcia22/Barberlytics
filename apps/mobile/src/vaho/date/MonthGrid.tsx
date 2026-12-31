import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { isDayAllowed } from "./dateLimits";
import { longDate } from "./dateText";
import { monthTitle, monthWeeks, sameDay, shiftMonth, WEEKDAY_INITIALS } from "./monthDays";
import { PeriodSwipe } from "./PeriodSwipe";

interface MonthGridProps {
  value: Date | null;
  /** El mes que se ve al abrir sin valor. */
  initial: Date;
  min?: Date;
  max?: Date;
  onPick: (date: Date) => void;
  /** A todo el ancho, y deslizar de lado pasa de mes: el mes que se despliega dentro de una pantalla. */
  stretch?: boolean;
}

const DAY_SIZE = 40;

/**
 * El mes de Vaho, para Expo web y la doc: allí no hay calendario del sistema y el del navegador sale con
 * los colores de Chrome. En el teléfono, iOS y Android pintan el suyo, salvo el mes que la agenda despliega bajo
 * la fecha (`stretch`): Android solo tiene el suyo en un diálogo, que la taparía.
 */
export function MonthGrid({ value, initial, min, max, onPick, stretch = false }: MonthGridProps) {
  const [month, setMonth] = React.useState(() => shiftMonth(value ?? initial, 0));
  const [seen, setSeen] = React.useState(value);
  // Si el día cambia desde fuera, el mes que se ve lo sigue.
  if (value && seen?.getTime() !== value.getTime()) {
    setSeen(value);
    setMonth(shiftMonth(value, 0));
  }
  const today = new Date();
  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const lastOfPrevious = new Date(month.getFullYear(), month.getMonth(), 0);
  const canGoBack = isDayAllowed(lastOfPrevious, min);
  const canGoOn = isDayAllowed(next, undefined, max);
  const buttonSize = stretch ? "icon" : "icon-sm";
  const weeks = monthWeeks(month).map((week) => (
    <View key={week[0].getTime()} className="flex-row justify-between">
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
  ));
  return (
    <View style={stretch ? undefined : { width: DAY_SIZE * 7 }} className="gap-1">
      <View className="flex-row items-center justify-between">
        <Button variant="ghost" size={buttonSize} aria-label="Mes anterior" disabled={!canGoBack} onPress={() => setMonth(previous)}>
          <ThemaIcon name="chevronLeft" size="sm" />
        </Button>
        <Text weight="semibold" size="sm" aria-live="polite">
          {monthTitle(month)}
        </Text>
        <Button variant="ghost" size={buttonSize} aria-label="Mes siguiente" disabled={!canGoOn} onPress={() => setMonth(next)}>
          <ThemaIcon name="chevronRight" size="sm" />
        </Button>
      </View>
      <View className="flex-row justify-between" aria-hidden>
        {WEEKDAY_INITIALS.map((initialLetter) => (
          <View key={initialLetter} style={{ width: DAY_SIZE }} className="items-center py-1">
            <Text size="xs" tone="muted">
              {initialLetter}
            </Text>
          </View>
        ))}
      </View>
      {stretch ? (
        <PeriodSwipe nextDisabled={!canGoOn} onStep={(direction) => (direction === 1 || canGoBack) && setMonth(direction === 1 ? next : previous)}>
          {weeks}
        </PeriodSwipe>
      ) : (
        weeks
      )}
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
