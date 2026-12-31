import { addMonths, endOfMonth, format, isSameMonth, parseISO, startOfMonth } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { dayWeightOf } from "@/features/calendar/dayWeight";
import { dayFigure, periodSummary, type PeriodDay } from "@/features/calendar/periodLens";
import { useCalendarMonth, useCalendarRange, useDayRhythm } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { DATE_FNS, shortDate, shortWeekday } from "~/vaho/date/dateText";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { ModuleScreen } from "~/vaho/navigation";
import { MonthOccupancyGrid } from "~/vaho/scheduling";
import { Text } from "~/vaho/typography";

import { agendaActions } from "./agendaActions";
import { AgendaControl } from "./AgendaControl";
import { AgendaError } from "./AgendaError";
import { openDayPanel } from "./agendaRoutes";
import type { AgendaViewProps } from "./agendaView";
import { TeamStrip } from "./TeamStrip";
import { useAgendaDay } from "./useAgendaDay";
import { usePeriodFilters } from "./usePeriodFilters";

/** El mes por ocupación, para saber dónde queda sitio, a pantalla completa. Con un filtro, cada día dice cuántas citas lo cumplen. Tocar un día lo cuenta en la franja; de ahí se abre su resumen. */
export function MonthAgenda({ dateKey, onDate, scope, onScope, team, focus, onFocus, picks, onPicks }: AgendaViewProps) {
  const { status } = useSession();
  const { date, now, can, ctx } = useAgendaDay(dateKey);
  const month = useCalendarMonth(format(date, "yyyy-MM"), can.ownBarberId ?? team);
  const { data: rhythm } = useDayRhythm();
  const isOffline = useOnline() === false;
  const step = (direction: 1 | -1) => onDate(addMonths(date, direction));

  const person = can.ownBarberId ?? team;
  const range = useCalendarRange(dayKey(startOfMonth(date)), dayKey(endOfMonth(date)));
  const { action: filters, chips, lens } = usePeriodFilters({ ctx, appointments: range.data, team: person, focus, onFocus, picks, onPicks });
  // Con un filtro hacen falta las citas además de las cifras del mes.
  const isLoading = month.isPending || (lens.mode === "match" && !range.data);
  const matched = new Map<string, number>();
  for (const item of range.data ?? []) if ((!person || item.barberId === person) && lens.matches(item)) matched.set(item.start.slice(0, 10), (matched.get(item.start.slice(0, 10)) ?? 0) + 1);
  const measured: PeriodDay[] = (month.data?.days ?? []).map(({ date: key, occupancy, count }) => ({ date: parseISO(key), load: occupancy, total: count, matched: matched.get(key) ?? 0, timeOff: 0 }));
  const summary = month.data && !isLoading ? periodSummary(lens.mode, measured, t) : null;
  const days = measured.map((day) => {
    const weight = day.load === null ? null : dayWeightOf(rhythm, day.date);
    return { date: day.date, occupancy: day.load, count: day.total, figure: dayFigure(lens.mode, day, t), marker: weight && weight.level !== "normal" ? t(`calendar.weight.${weight.level}`) : undefined };
  });
  const failed = month.error && !month.data ? month : lens.mode === "match" && range.error && !range.data ? range : null;
  const label = format(date, "LLLL yyyy", DATE_FNS);
  const actions = agendaActions({ dateKey, barberId: team ?? undefined, can, isOffline, filters, onRefresh: () => void Promise.all([month.refetch(), range.refetch()]) });

  return (
    <ModuleScreen
      title="Agenda"
      fill
      roundPrimary
      actions={actions.filter((action) => action.primary)}
      control={
        <AgendaControl
          actions={actions}
          label={`${label.charAt(0).toUpperCase()}${label.slice(1)}`}
          onStep={step}
          previousLabel="Mes anterior"
          nextLabel="Mes siguiente"
          today={isSameMonth(date, now) ? undefined : { label: "Hoy", onSelect: () => onDate(new Date()) }}
          picker={{ selected: date, onSelect: onDate, "aria-label": "Elegir otro mes" }}
        />
      }
    >
      <OfflineBanner lastSync={month.dataUpdatedAt ? new Date(month.dataUpdatedAt) : undefined} />
      <TeamStrip barbers={ctx?.catalog.barbers} scope={scope} onScope={onScope} />
      {chips ? <View className="py-2">{chips}</View> : null}
      {failed ? (
        <View className="px-page">
          <AgendaError error={failed.error} onRetry={failed.refetch} />
        </View>
      ) : (
        <View className="grow gap-2">
          {summary ? (
            <Text size="sm" tone="secondary" tabular className="px-page pt-2">
              {[summary.text, summary.top ? t(lens.mode === "match" ? "calendar.lens.top" : "calendar.compact.busiest", { day: `${shortWeekday(summary.top)} ${shortDate(summary.top, now)}` }) : null].filter(Boolean).join(" · ")}
            </Text>
          ) : null}
          <MonthOccupancyGrid fill month={date} days={days} selected={date} onSelectDay={onDate} onOpenDay={(day) => openDayPanel(dayKey(day))} onStep={step} today={now} loading={isLoading && status !== "demo"} />
        </View>
      )}
    </ModuleScreen>
  );
}
