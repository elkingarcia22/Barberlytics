import { addDays, isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { applyDayHours, appointmentGroups, isActive, matchesFilters, visibleBarbers } from "@/features/calendar/calendarModel";
import { dayPulse } from "@/features/calendar/pulseModel";
import type { Appointment, CalendarDay, TimeBlock } from "@/features/calendar/types";
import { useCalendarDays } from "~/data/agendaViews";
import { dayKey, useAgendaResources } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { longDate } from "~/vaho/date/dateText";
import { PeriodSwipe } from "~/vaho/date/PeriodSwipe";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback";
import { ListSection } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { agendaActions } from "./agendaActions";
import { AgendaControl } from "./AgendaControl";
import { AgendaError } from "./AgendaError";
import { AgendaListSkeleton } from "./AgendaListSkeleton";
import { focusTiles, type AgendaFocus } from "./agendaGrid";
import { hasPicks, NO_RESOURCES, pickMatcher, pickOptions } from "./agendaPicks";
import { countText, dayText } from "./agendaText";
import type { AgendaViewProps } from "./agendaView";
import { AppointmentRow } from "./AppointmentRow";
import { BlockRow } from "./BlockRow";
import { TeamStrip } from "./TeamStrip";
import { useAgendaDay } from "./useAgendaDay";
import { useAgendaFilters } from "./useAgendaFilters";
import { useGridActions } from "./useGridActions";

/** Los tres ratos del día, con la hora en la que acaba cada uno. */
const PARTS = [
  { id: "morning", label: "Mañana", until: 12 },
  { id: "afternoon", label: "Tarde", until: 18 },
  { id: "evening", label: "Noche", until: 24 },
] as const;

const dayTitle = (date: Date) => longDate(date).replace(/^./, (letter) => letter.toUpperCase());

const nothing = () => undefined;

/** Las citas que se ven, en orden: las de ese momento y de ese barbero. Las anuladas, solo si se piden. */
export function listed(appointments: readonly Appointment[], focus: AgendaFocus, team: string | null, now: Date, matches: (appointment: Appointment) => boolean = () => true): readonly Appointment[] {
  const inFocus = (item: Appointment) => {
    if (focus === "closed") return !isActive(item);
    return isActive(item) && (focus === "all" || matchesFilters(item, { stages: [focus], serviceIds: [] }, now));
  };
  return appointments.filter((item) => (!team || item.barberId === team) && inFocus(item) && matches(item)).sort((a, b) => a.start.localeCompare(b.start) || a.barberId.localeCompare(b.barberId));
}

type AgendaEntry = { id: string; time: string } & ({ appointment: Appointment } | { block: TimeBlock });

/** Cuántos días se suman al llegar al final, y hasta cuántos. Los mismos que en la web. */
const DAYS_PER_STEP = 3;
const MAX_DAYS = 31;

const partOf = ({ time }: AgendaEntry) => PARTS.find(({ until }) => Number(time.slice(0, 2)) < until)?.id;

/** Las citas y los bloqueos, uno debajo de otro, desde el día elegido y sumando los siguientes al bajar. */
export function ListAgenda({ dateKey, onDate, scope, onScope, team, focus, onFocus, picks, onPicks }: AgendaViewProps) {
  const { status } = useSession();
  const { date, now, can, ctx, day, error, isPending, updatedAt, refetch } = useAgendaDay(dateKey);
  const isOffline = useOnline() === false;
  const { data: resources = NO_RESOURCES } = useAgendaResources();
  // Cada día elegido empieza otra vez con uno solo.
  const [span, setSpan] = React.useState({ from: dateKey, days: 1 });
  const count = span.from === dateKey ? span.days : 1;
  const dates = Array.from({ length: count }, (_, index) => addDays(date, index));
  const results = useCalendarDays(dates.map(dayKey));
  const isLoadingMore = results.some((result) => !result.data && !result.error);
  const failed = results.slice(1).filter((result) => result.error && !result.data);

  const own = React.useMemo(() => (day?.appointments ?? []).filter((item) => !team || item.barberId === team), [day, team]);
  const appointments = day?.appointments ?? [];
  const isFiltered = focus !== "all" || hasPicks(picks);
  const entriesOf = (data: CalendarDay, on: Date): readonly AgendaEntry[] => {
    if (!ctx) return [];
    const matches = pickMatcher(picks, { ctx, appointments: data.appointments, resources });
    const shown = new Set(visibleBarbers(applyDayHours(ctx.catalog.barbers, on, data.hours), scope, on).map(({ id }) => id));
    return [
      ...listed(data.appointments, focus, team, now, matches).map((appointment) => ({ id: appointment.id, time: appointment.start.slice(11, 16), appointment })),
      ...(isFiltered ? [] : data.blocks.filter(({ barberId }) => shown.has(barberId)).map((block) => ({ id: block.id, time: block.startTime, block }))),
    ].sort((a, b) => a.time.localeCompare(b.time));
  };
  // El primer día sale de su propia consulta: con ella se refresca lo de hoy.
  const loaded = dates.flatMap((on, index) => {
    const data = index === 0 ? day : results[index].data;
    return data ? [{ on, data, entries: entriesOf(data, on) }] : [];
  });
  const rows = (loaded[0]?.entries ?? []).filter((entry) => "appointment" in entry).length;
  const tiles = ctx ? focusTiles({ pulse: dayPulse(own, ctx.catalog, now), closed: own.filter((item) => !isActive(item)).length }, focus) : undefined;
  const { action: filters, chips } = useAgendaFilters({ tiles, focus, onFocus, resultCount: rows, picks: ctx ? { value: picks, onChange: onPicks, options: pickOptions({ ctx, appointments: own, resources }) } : undefined });
  const step = (direction: 1 | -1) => onDate(addDays(date, direction));
  const actions = agendaActions({ dateKey, barberId: team ?? undefined, can, isOffline, filters, onRefresh: () => void refetch() });
  const { openBlock, appointmentMenu, blockMenu } = useGridActions({ ctx, can, now, appointmentOf: nothing, blockOf: nothing, targetOf: nothing });
  const more = () => {
    if (day && !isLoadingMore && !failed.length && count < MAX_DAYS) setSpan({ from: dateKey, days: Math.min(MAX_DAYS, count + DAYS_PER_STEP) });
  };

  return (
    <ModuleScreen
      title="Agenda"
      onEndReached={more}
      roundPrimary
      actions={actions.filter((action) => action.primary)}
      control={
        <AgendaControl
          actions={actions}
          label={dayText(date, now)}
          caption={rows ? countText(rows) : undefined}
          onStep={step}
          previousLabel="Día anterior"
          nextLabel="Día siguiente"
          today={isSameDay(date, now) ? undefined : { label: "Hoy", onSelect: () => onDate(new Date()) }}
          picker={{ selected: date, onSelect: onDate, "aria-label": "Elegir otro día" }}
        />
      }
    >
      <OfflineBanner lastSync={updatedAt} />
      <TeamStrip inset barbers={ctx?.catalog.barbers} scope={scope} onScope={onScope} />
      {chips ? <View className="-mx-page pb-3">{chips}</View> : null}
      {error ? (
        <AgendaError error={error} onRetry={refetch} />
      ) : isPending && status !== "demo" ? (
        <AgendaListSkeleton />
      ) : !ctx ? (
        <EmptyState icon="calendar" title={t("calendar.agenda.empty")} />
      ) : (
        <PeriodSwipe onStep={step}>
          <View className="gap-6">
            {loaded.map(({ on, data, entries }, index) => {
              // El día elegido se dice aunque esté vacío; de los siguientes, solo los que tienen algo.
              if (!entries.length && index > 0) return null;
              const groups = appointmentGroups(data.appointments);
              return (
                <View key={dayKey(on)} className="gap-3">
                  {index > 0 ? (
                    <Text size="lg" weight="semibold" accessibilityRole="header">
                      {dayTitle(on)}
                    </Text>
                  ) : null}
                  {entries.length === 0 ? <EmptyDay isFiltered={isFiltered} team={team} /> : null}
                  {PARTS.map(({ id, label }) => {
                    const items = entries.filter((entry) => partOf(entry) === id);
                    return items.length ? (
                      <ListSection records key={id} title={`${label} · ${items.length}`}>
                        {items.map((entry) =>
                          "block" in entry ? (
                            <BlockRow key={entry.id} block={entry.block} date={on} ctx={ctx} onOpen={(block, start, end) => void openBlock(block, start, end)} menu={blockMenu(entry.block, on)} />
                          ) : (
                            <AppointmentRow key={entry.id} appointment={entry.appointment} ctx={ctx} group={groups.get(entry.id)} menu={appointmentMenu(entry.appointment)} />
                          ),
                        )}
                      </ListSection>
                    ) : null;
                  })}
                </View>
              );
            })}
            {failed.length ? (
              <Button variant="outline" onPress={() => failed.forEach((result) => void result.refetch())}>
                Reintentar los días siguientes
              </Button>
            ) : isLoadingMore ? (
              <AgendaListSkeleton rows={2} />
            ) : count < MAX_DAYS ? (
              // Con pocas citas no hay hasta dónde bajar: el botón hace lo mismo.
              <Button variant="outline" onPress={more}>
                Ver los días siguientes
              </Button>
            ) : null}
          </View>
        </PeriodSwipe>
      )}
    </ModuleScreen>
  );
}

function EmptyDay({ isFiltered, team }: { isFiltered: boolean; team: string | null }) {
  if (isFiltered) return <EmptyState icon="calendar" title={t("calendar.pulse.focusEmpty")} description={t("calendar.pulse.focusEmptyHint")} />;
  return <EmptyState icon="calendar" title={t("calendar.agenda.empty")} description={team ? "Mira otro día o a otro barbero." : "Crea la primera con el botón «Crear cita»."} />;
}
