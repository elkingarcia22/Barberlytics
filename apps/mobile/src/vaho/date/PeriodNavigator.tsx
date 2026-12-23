import * as React from "react";
import { View } from "react-native";

import { formatPeriodLabel, isCurrentPeriod, shiftPeriod, type PeriodGranularity } from "@/components/date/periodRange";
import { SegmentedControl } from "~/vaho/selection/SegmentedControl";

import { DATE_LOCALE, shortDate, shortWeekday } from "./dateText";
import { PeriodStepper } from "./PeriodStepper";

export type { PeriodGranularity };

const GRANULARITIES: readonly PeriodGranularity[] = ["day", "week", "month"];

export interface PeriodNavigatorLabels {
  day: string;
  week: string;
  month: string;
  today: string;
  previous: string;
  next: string;
  aria: string;
}

const LABELS: PeriodNavigatorLabels = { day: "Día", week: "Semana", month: "Mes", today: "Hoy", previous: "Periodo anterior", next: "Periodo siguiente", aria: "Periodo" };

/** El rótulo cabe en una línea junto a «Hoy»: el día va corto y el año solo se dice si no es este. */
export function phonePeriodLabel(date: Date, granularity: PeriodGranularity, today = new Date()): string {
  if (granularity === "day") {
    const weekday = shortWeekday(date);
    return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${shortDate(date, today)}`;
  }
  const label = formatPeriodLabel(date, granularity, DATE_LOCALE);
  return label.replace(new RegExp(` de ${today.getFullYear()}$`), "");
}

/** PeriodNavigator (ola E): el grano arriba (día, semana, mes) y debajo el `PeriodStepper`, en dos filas. */
export interface PeriodNavigatorProps {
  granularity: PeriodGranularity;
  onGranularityChange: (granularity: PeriodGranularity) => void;
  /** Cualquier día del periodo que se mira. */
  date: Date;
  onDateChange: (date: Date) => void;
  labels?: Partial<PeriodNavigatorLabels>;
  /** No deja pasar de hoy. Activo por defecto. */
  clampToToday?: boolean;
}

export function PeriodNavigator({ granularity, onGranularityChange, date, onDateChange, labels: custom, clampToToday = true }: PeriodNavigatorProps) {
  const labels = { ...LABELS, ...custom };
  const isCurrent = isCurrentPeriod(date, granularity);
  return (
    <View className="gap-2">
      <SegmentedControl
        accessibilityLabel={labels.aria}
        value={granularity}
        onChange={(value) => onGranularityChange(value as PeriodGranularity)}
        options={GRANULARITIES.map((value) => ({ value, label: labels[value] }))}
      />
      <PeriodStepper
        label={phonePeriodLabel(date, granularity)}
        spokenLabel={formatPeriodLabel(date, granularity, DATE_LOCALE)}
        onStep={(direction) => onDateChange(shiftPeriod(date, granularity, direction))}
        previousLabel={labels.previous}
        nextLabel={labels.next}
        nextDisabled={clampToToday && isCurrent}
        today={isCurrent ? undefined : { label: labels.today, onSelect: () => onDateChange(new Date()) }}
      />
    </View>
  );
}
