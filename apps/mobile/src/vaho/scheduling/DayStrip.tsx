import { addDays, isSameDay, parseISO } from "date-fns";
import * as React from "react";
import { FlatList, useWindowDimensions, View } from "react-native";

import { toIsoDate } from "@/components/date/periodRange";
import { longDate, shortWeekday } from "~/vaho/date/dateText";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

const DAY_WIDTH = 64;
const GAP = 8;
const STEP = DAY_WIDTH + GAP;

/**
 * DayStrip (ola E): los días en fila, con el dedo. Cada uno mide 64 × 80, como el grande de la web, y el
 * elegido se centra solo. `marked` pone un punto que también se dice en voz alta.
 */
export interface DayStripProps {
  first: Date;
  count: number;
  value: Date;
  onValueChange: (day: Date) => void;
  /** Días (`AAAA-MM-DD`) con punto. */
  marked?: ReadonlySet<string>;
  /** Lo que significa el punto para el lector. */
  markedLabel?: string;
  /** Días que no se pueden elegir (cerrado). */
  isDayDisabled?: (day: Date) => boolean;
  "aria-label"?: string;
  /** El margen de la pantalla, cuando la tira va de borde a borde: el primer día cae alineado con lo demás. */
  inset?: number;
}

export function DayStrip({ first, count, value, onValueChange, marked, markedLabel = "con citas", isDayDisabled, "aria-label": ariaLabel = "Elige el día", inset = 0 }: DayStripProps) {
  const list = React.useRef<FlatList<Date>>(null);
  const { width } = useWindowDimensions();
  const firstKey = toIsoDate(first);
  // De la clave y no de `first`: quien la usa suele pasar una fecha nueva en cada render, y la lista se rehacía.
  const days = React.useMemo(() => Array.from({ length: count }, (_, index) => addDays(parseISO(firstKey), index)), [firstKey, count]);
  const index = days.findIndex((day) => isSameDay(day, value));
  const centered = Math.max(0, inset + index * STEP - (width - DAY_WIDTH) / 2);
  const mounted = React.useRef(false);
  React.useEffect(() => {
    // Al abrir, sin movimiento: `contentOffset` no hace nada en web y el día elegido quedaba fuera de la vista.
    if (index >= 0) list.current?.scrollToOffset({ offset: centered, animated: mounted.current });
    mounted.current = true;
  }, [index, centered]);

  return (
    <FlatList
      ref={list}
      horizontal
      data={days}
      keyExtractor={toIsoDate}
      extraData={[value, marked, isDayDisabled]}
      showsHorizontalScrollIndicator={false}
      snapToInterval={STEP}
      decelerationRate="fast"
      contentOffset={{ x: centered, y: 0 }}
      getItemLayout={(_, at) => ({ length: STEP, offset: inset + STEP * at, index: at })}
      initialNumToRender={Math.max(10, index + 8)}
      contentContainerStyle={{ gap: GAP, paddingVertical: 4, paddingHorizontal: inset }}
      accessibilityRole="radiogroup"
      accessibilityLabel={ariaLabel}
      renderItem={({ item: day }) => (
        <Day day={day} selected={isSameDay(day, value)} marked={marked?.has(toIsoDate(day)) ? markedLabel : undefined} disabled={isDayDisabled?.(day) ?? false} onPress={() => onValueChange(day)} />
      )}
    />
  );
}

function Day({ day, selected, marked, disabled, onPress }: { day: Date; selected: boolean; marked?: string; disabled: boolean; onPress: () => void }) {
  // NativeWind en web no repinta el color del texto al cambiar la clase: la key lo remonta.
  const state = selected ? "on" : "off";
  return (
    <VahoPressable
      onPress={() => {
        if (selected) return;
        haptic("selection");
        onPress();
      }}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      accessibilityLabel={[longDate(day), marked].filter(Boolean).join(", ")}
      pressedClassName="active:opacity-80"
      style={{ width: DAY_WIDTH }}
      className={cn("min-h-20 items-center justify-center gap-0.5 rounded-2xl border", selected ? "border-primary bg-primary" : "border-border bg-surface")}
    >
      <Text key={`dia-${state}`} size="xs" weight="medium" maxScale={MAX_SCALE.chrome} className={cn("uppercase tracking-wide", selected ? "text-primary-foreground opacity-80" : "text-text-muted")}>
        {isSameDay(day, new Date()) ? "Hoy" : shortWeekday(day)}
      </Text>
      <Text key={`numero-${state}`} size="xl" weight="semibold" tabular maxScale={MAX_SCALE.chrome} className={selected ? "text-primary-foreground" : "text-text-primary"}>
        {day.getDate()}
      </Text>
      {marked ? <View className={cn("absolute bottom-1.5 size-1.5 rounded-full", selected ? "bg-primary-foreground" : "bg-primary")} /> : null}
    </VahoPressable>
  );
}
