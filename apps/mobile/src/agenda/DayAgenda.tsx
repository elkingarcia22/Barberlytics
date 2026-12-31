import { addDays, isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { toLocalIso } from "@/features/calendar/calendarModel";
import { useAbsences } from "~/data/agendaViews";
import { useAgendaResources } from "~/data/calendar";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback";
import { ModuleScreen } from "~/vaho/navigation";
import { ResourceDayGrid } from "~/vaho/scheduling";
import { Text } from "~/vaho/typography";

import { agendaActions } from "./agendaActions";
import { AgendaControl } from "./AgendaControl";
import { AgendaError } from "./AgendaError";
import { buildGrid, focusTiles, type AgendaFocus, type AgendaGrid } from "./agendaGrid";
import { hasPicks, NO_RESOURCES, pickMatcher, pickOptions, type AgendaPicks } from "./agendaPicks";
import { newAppointment, newBlock } from "./agendaRoutes";
import { dayText } from "./agendaText";
import type { AgendaViewProps } from "./agendaView";
import { isPreset, teamPresets } from "./TeamStrip";
import { useAgendaDay } from "./useAgendaDay";
import { useAgendaFilters } from "./useAgendaFilters";
import { useGridActions } from "./useGridActions";

/** Las citas que cumplen lo elegido: las demás salen apagadas. */
const matchesOf = (grid: AgendaGrid | null) => (grid?.events ?? []).filter((event) => event.kind !== "block" && !event.faded);

/** El día de la barbería: en qué va, quién atiende a quién y los huecos. El barbero ve su columna; los demás, la de quien trabaja, la de todos o la de una persona. */
export function DayAgenda({ dateKey, onDate, scope, onScope, focus, onFocus, picks, onPicks }: AgendaViewProps) {
  const { status } = useSession();
  const { date, now, can, ctx, day, error, isPending, updatedAt, refetch } = useAgendaDay(dateKey);
  const isOffline = useOnline() === false;

  const { data: resources = NO_RESOURCES } = useAgendaResources();
  const { data: absences } = useAbsences(picks.timeOff?.type === "absence");
  const gridOf = React.useCallback(
    (nextFocus: AgendaFocus, nextPicks: AgendaPicks) =>
      ctx && day ? buildGrid(day, ctx, date, nextFocus, { matches: pickMatcher(nextPicks, { ctx, appointments: day.appointments, resources }), highlightLinked: nextPicks.linked, timeOff: nextPicks.timeOff, absences, scope }) : null,
    [ctx, day, date, resources, absences, scope],
  );
  const grid = React.useMemo(() => gridOf(focus, picks), [gridOf, focus, picks]);
  const options = React.useMemo(() => (ctx && day ? pickOptions({ ctx, appointments: day.appointments, resources }) : null), [ctx, day, resources]);
  const isFiltered = focus !== "all" || hasPicks(picks);
  const matching = matchesOf(grid);
  /** La ausencia o el bloqueo que se pidió ver, si cae en este día: la rejilla abre a su hora. */
  const shownTimeOff = picks.timeOff ? grid?.events.find((event) => event.kind === "block") : undefined;
  /** El barbero solo ve su columna: sin tira ni «Trabajando». */
  const hasTeam = (ctx?.catalog.barbers.length ?? 0) > 1;

  /** Si nadie de la columna que se mira cumple lo elegido, se pasa a la primera que sí. */
  const showMatches = (nextFocus: AgendaFocus, nextPicks: AgendaPicks) => {
    if (isPreset(scope)) return;
    const matches = matchesOf(gridOf(nextFocus, nextPicks));
    if ((nextFocus !== "all" || hasPicks(nextPicks)) && matches.length && !matches.some((event) => event.resourceId === scope)) onScope(matches[0].resourceId);
  };
  // Elegir citas y mirar una sola ausencia no van juntos: lo último que se toca manda.
  const pickFocus = (next: AgendaFocus) => {
    const rest = { ...picks, timeOff: null };
    onFocus(next);
    if (picks.timeOff) onPicks(rest);
    showMatches(next, rest);
  };
  const pick = (next: AgendaPicks) => {
    const rest = { ...next, timeOff: null };
    onPicks(rest);
    showMatches(focus, rest);
  };

  const { openBlock: _open, appointmentMenu: _appointment, blockMenu: _block, ...handlers } = useGridActions({
    ctx,
    can,
    now,
    appointmentOf: (id) => day?.appointments.find((item) => item.id === id),
    blockOf: (id) => day?.blocks.find((item) => item.id === id),
    targetOf: (drop) => (day ? { day, date, barberId: drop.resourceId } : undefined),
  });

  const tiles = grid ? focusTiles(grid, focus) : [];
  const { action: filters, chips } = useAgendaFilters({ tiles, focus, onFocus: pickFocus, resultCount: picks.timeOff ? undefined : matching.length, picks: options ? { value: picks, onChange: pick, options } : undefined });
  const actions = agendaActions({ dateKey, barberId: isPreset(scope) ? undefined : scope, can, isOffline, filters, onRefresh: () => void refetch() });

  const isToday = isSameDay(date, now);
  const pulse = grid?.pulse;
  // Cuántas citas hay lo dicen los filtros; aquí, lo que lleva cobrado el día.
  // Sin centavos: es de un vistazo, y con ellos ocupa tres líneas a 320 px.
  const summary = ctx && pulse?.total && can.showTotals ? `Cobrados ${ctx.formatMoney(Math.round(pulse.collected))} de ${ctx.formatMoney(Math.round(pulse.expected))}` : undefined;
  const isDemo = status === "demo";

  return (
    <ModuleScreen
      title="Agenda"
      scroll={false}
      roundPrimary
      actions={actions.filter((action) => action.primary)}
      control={
        <AgendaControl
          actions={actions}
          label={dayText(date, now)}
          caption={summary}
          onStep={(direction) => onDate(addDays(date, direction))}
          previousLabel="Día anterior"
          nextLabel="Día siguiente"
          today={isToday ? undefined : { label: "Hoy", onSelect: () => onDate(new Date()) }}
          picker={{ selected: date, onSelect: onDate, "aria-label": "Elegir otro día" }}
        />
      }
    >
      <OfflineBanner lastSync={updatedAt} />
      {error ? (
        <AgendaError error={error} onRetry={refetch} />
      ) : grid && grid.resources.length === 0 ? (
        <EmptyState icon="calendar" title={can.ownBarberId ? "Este día no trabajas" : "Este día nadie trabaja"} description="No hay citas ni horario. Prueba con otro día." />
      ) : (
        <>
          {chips ? <View className="pb-2">{chips}</View> : null}
          {/* Con todas apagadas, la rejilla sola no dice si el filtro no encontró nada. */}
          {grid && isFiltered && matching.length === 0 && !shownTimeOff ? (
            <Text size="sm" tone="secondary" accessibilityLiveRegion="polite" className="px-page pb-2">
              {picks.timeOff ? "Lo que buscas no cae en este día." : t("calendar.pulse.focusEmpty")}
            </Text>
          ) : null}
          <ResourceDayGrid
            // La rejilla decide dónde abrir al montarse: cada día, con sus datos, es una nueva.
            key={`${dateKey}-${grid ? "lista" : "cargando"}-${shownTimeOff?.id ?? ""}`}
            openAt={shownTimeOff?.start}
            date={date}
            now={now}
            resources={grid?.resources ?? []}
            events={grid?.events ?? []}
            startHour={grid?.startHour}
            endHour={grid?.endHour}
            loading={isPending && !isDemo}
            offline={isOffline}
            presets={hasTeam ? teamPresets() : undefined}
            resourceId={hasTeam ? scope : undefined}
            onResourceChange={onScope}
            onDayStep={(direction) => onDate(addDays(date, direction))}
            onSlotPress={!can.canCreateAppointments ? undefined : ({ start, resourceId }) => newAppointment({ date: dateKey, time: toLocalIso(start).slice(11), barberId: resourceId })}
            offHours={can.canForce}
            resourceActions={() => [
              ...(can.canCreateAppointments ? [{ id: "appointment", label: t("calendar.create.title") }] : []),
              ...(can.canCreateBlock ? [{ id: "block", label: t("calendar.barberMenu.block") }] : []),
            ]}
            onResourceAction={({ id }, action) => (action === "block" ? newBlock(dateKey, id) : newAppointment({ date: dateKey, barberId: id }))}
            {...handlers}
          />
        </>
      )}
    </ModuleScreen>
  );
}
