import * as React from "react";
import { View } from "react-native";

import { formatPeriodLabel, isCurrentPeriod, shiftPeriod, type PeriodGranularity } from "@/components/date/periodRange";
import { SegmentedControl } from "~/vaho/selection/SegmentedControl";

import { DATE_LOCALE } from "./dateText";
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
        label={formatPeriodLabel(date, granularity, DATE_LOCALE)}
        onStep={(direction) => onDateChange(shiftPeriod(date, granularity, direction))}
        previousLabel={labels.previous}
        nextLabel={labels.next}
        nextDisabled={clampToToday && isCurrent}
        today={isCurrent ? undefined : { label: labels.today, onSelect: () => onDateChange(new Date()) }}
      />
    </View>
  );
}
