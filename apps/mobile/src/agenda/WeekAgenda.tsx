import { addDays, isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { dayWeightOf } from "@/features/calendar/dayWeight";
import { dayFigure } from "@/features/calendar/periodLens";
import type { Appointment, CalendarDay } from "@/features/calendar/types";
import { WEEK_DAYS, weekStartOf } from "@/features/calendar/weekModel";
import { useCalendarDays, useDayRhythm } from "~/data/agendaViews";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";
import { longDate, shortRange, shortWeekday, spokenRange } from "~/vaho/date/dateText";
import { PeriodSwipe } from "~/vaho/date/PeriodSwipe";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState, Progress } from "~/vaho/feedback";
import { ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { useSession } from "~/session/SessionProvider";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { agendaActions } from "./agendaActions";
import { AgendaControl } from "./AgendaControl";
import { AgendaError } from "./AgendaError";
import { AgendaListSkeleton } from "./AgendaListSkeleton";
import { setAgendaPrefs } from "./agendaPrefs";
import { countText } from "./agendaText";
import type { AgendaViewProps } from "./agendaView";
import { TeamStrip } from "./TeamStrip";
import { useAgendaDay } from "./useAgendaDay";
import { usePeriodFilters } from "./usePeriodFilters";
import { WeekBarberGrid } from "./WeekBarberGrid";
import { summarizeDay } from "./weekSummary";

/** El día y su número, como una hoja de calendario. Hoy va lleno. */
function DayTile({ date, isToday }: { date: Date; isToday: boolean }) {
  const tone = isToday ? "text-primary-foreground" : undefined;
  return (
    <View className={cn("h-11 w-11 items-center justify-center rounded-xl", isToday ? "bg-primary" : "bg-surface-subtle")}>
      <Text size="xs" tone={isToday ? undefined : "muted"} maxScale={MAX_SCALE.chrome} className={cn("capitalize", tone)}>
        {shortWeekday(date)}
      </Text>
      <Text weight="semibold" maxScale={MAX_SCALE.chrome} className={cn("tabular-nums", tone)}>
        {String(date.getDate())}
      </Text>
    </View>
  );
}

/** La semana del equipo en siete filas que llenan la pantalla: cuántas citas, cuánto de la jornada está reservado y qué se espera. Tocar una abre su día. La de una persona va por horas. */
export function WeekAgenda({ dateKey, onDate, scope, onScope, team, focus, onFocus, picks, onPicks }: AgendaViewProps) {
  const { status } = useSession();
  const { date, now, can, ctx, error: contextError, refetch } = useAgendaDay(dateKey);
  const first = weekStartOf(date);
  const dates = Array.from({ length: WEEK_DAYS }, (_, index) => addDays(first, index));
  // Con una sola persona, la semana es su agenda por horas; con varias, cuánto lleva cada día.
  const person = ctx?.catalog.barbers.find(({ id }) => id === (can.ownBarberId ?? team));
  const results = useCalendarDays(dates.map(dayKey));
  const { data: rhythm } = useDayRhythm();
  const isOffline = useOnline() === false;

  const days = results.map(({ data }) => data);
  const isReady = Boolean(ctx) && days.every(Boolean);
  const loaded = isReady ? days.flatMap((day) => day?.appointments ?? []) : undefined;
  const { action: filters, chips, lens } = usePeriodFilters({ ctx, appointments: loaded, team: person?.id ?? team, focus, onFocus, picks, onPicks });
  const { mode, matches } = lens;
  const isFaded = React.useMemo(() => (mode === "match" ? (item: Appointment) => !matches(item) : undefined), [mode, matches]);
  const error = isReady ? null : (contextError ?? results.find((result) => result.error && !result.data)?.error);
  const rows = ctx && isReady ? dates.map((day, index) => ({ day, ...summarizeDay(day, days[index] as CalendarDay, ctx, team, lens.matches) })) : [];
  const total = rows.reduce((sum, { count }) => sum + count, 0);
  const matched = rows.reduce((sum, day) => sum + day.matched, 0);
  const updated = Math.min(...results.map(({ dataUpdatedAt }) => dataUpdatedAt));
  const reload = () => Promise.all([refetch(), ...results.map((result) => result.refetch())]);
  const step = (direction: 1 | -1) => onDate(addDays(date, direction * WEEK_DAYS));
  const openDay = (day: Date) => {
    onDate(day);
    setAgendaPrefs({ view: "day" });
  };
  const actions = agendaActions({ dateKey, barberId: team ?? undefined, can, isOffline, filters, onRefresh: () => void reload() });

  return (
    <ModuleScreen
      title="Agenda"
      scroll={!person}
      fill
      roundPrimary
      actions={actions.filter((action) => action.primary)}
      control={
        <AgendaControl
          actions={actions}
          label={shortRange(first, dates[WEEK_DAYS - 1], now) ?? ""}
          spokenLabel={spokenRange(first, dates[WEEK_DAYS - 1])}
          caption={!isReady ? undefined : mode === "match" ? t("calendar.lens.matchLine", { count: matched, total }) : countText(total)}
          onStep={step}
          previousLabel="Semana anterior"
          nextLabel="Semana siguiente"
          today={dates.some((day) => isSameDay(day, now)) ? undefined : { label: "Hoy", onSelect: () => onDate(new Date()) }}
          picker={{ selected: date, onSelect: onDate, "aria-label": "Elegir otra semana" }}
        />
      }
    >
      <OfflineBanner lastSync={updated > 0 ? new Date(updated) : undefined} />
      <TeamStrip barbers={ctx?.catalog.barbers} scope={scope} onScope={onScope} />
      {chips ? <View className="py-2">{chips}</View> : null}
      {error ? (
        <View className="px-page">
          <AgendaError error={error} onRetry={reload} />
        </View>
      ) : status === "demo" ? (
        <EmptyState icon="calendar" title={t("calendar.agenda.empty")} />
      ) : !isReady || !ctx ? (
        <View className="px-page pt-2">
          <AgendaListSkeleton rows={WEEK_DAYS} />
        </View>
      ) : person ? (
        <WeekBarberGrid ctx={ctx} can={can} now={now} barber={person} dates={dates} days={days as CalendarDay[]} isFaded={isFaded} onOpenDay={openDay} />
      ) : (
        <PeriodSwipe fill onStep={step}>
          <ListSection fill>
            {rows.map(({ day, count, matched: found, load, expected }) => {
              const percent = load === null ? null : Math.round(load * 100);
              const weight = dayWeightOf(rhythm, day);
              const figure = dayFigure(mode, { load, matched: found, total: count, timeOff: 0 }, t);
              const share = figure ? figure.share : load;
              const title = figure ? t("calendar.lens.matchLine", { count: found, total: count }) : percent === null && count === 0 ? t("calendar.compact.closed") : countText(count);
              const mark = weight && weight.level !== "normal" && percent !== null ? t(`calendar.weight.${weight.level}`) : null;
              // Con la barra al lado no hace falta «ocupado»: así cabe en una línea y las siete filas miden lo mismo.
              const money = can.showTotals && found > 0 ? ctx.formatMoney(expected) : undefined;
              // Con filtro el título es más largo: el dinero baja a la segunda línea para no partirlo.
              const description = percent === null ? undefined : (figure ? [money, mark] : [`${percent} %`, mark]).filter(Boolean).join(" · ") || t("calendar.compact.full", { percent });
              return (
                <NavRow
                  key={dayKey(day)}
                  className={figure?.empty ? "grow opacity-60" : "grow"}
                  leading={<DayTile date={day} isToday={isSameDay(day, now)} />}
                  title={title}
                  meta={figure ? undefined : money}
                  description={description}
                  badge={
                    share === null ? undefined : (
                      <View className="w-14">
                        <Progress value={Math.round(share * 100)} className="h-1" />
                      </View>
                    )
                  }
                  aria-label={[longDate(day), title, percent === null || figure ? null : t("calendar.compact.full", { percent }), mark, money].filter(Boolean).join(", ")}
                  onPress={() => openDay(day)}
                />
              );
            })}
          </ListSection>
        </PeriodSwipe>
      )}
    </ModuleScreen>
  );
}
