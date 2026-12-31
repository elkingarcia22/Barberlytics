import * as React from "react";
import { addDays, format, parseISO } from "date-fns";
import { useQueries } from "@tanstack/react-query";
import { CalendarX2 } from "@/icons/glyphs/CalendarX2";
import { useAppT } from "@/app/i18n";
import { useLocale, useT } from "@/i18n";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { RowContextMenu, type RowAction } from "@/components/data-display";
import { Text } from "@/components/typography";
import { atMinutes, formatClock, formatClockRange, minutesOfDay, parseClock, ScheduleColorDot, scheduleColorProps, ScheduleMarkers } from "@/components/scheduling";
import { LazyListSentinel, useLazyRows } from "@/components/data-display/table-config";
import { SectionHeader } from "@/components/utility/SectionHeader";
import { IconTile } from "@/components/utility/IconTile";
import { capitalize, cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";
import { AppointmentStatusBadge, ClientAvatar, ClientTypeBadge, PersonAvatar } from "./calendarShared";
import { appointmentGroups, appointmentRange, durationLabel, applyDayHours, teamOnDay, appointmentStart, hasFilters, matchesFilters, findBarber, findClient, toEvent, visibleBarbers, type AgendaFilters, type ModelContext } from "./calendarModel";

import { calendarApi } from "./api";
import { dayGaps, type DayGap } from "./gapsModel";
import type { PeriodLens } from "./periodLens";
import { calendarKeys } from "./queries";
import { agendaLive } from "./agendaLive";
import { FULL_CALENDAR_ACCESS, scopeDay } from "./calendarAccess";
import { TimeOffStatusBadge } from "./timeOff/TimeOffStatusBadge";
import { BLOCK_CATEGORY_KEYS, type Appointment, type CalendarDay, type TeamFilter, type TimeBlock } from "./types";

/**
 * La vista Agenda: las citas y los bloqueos uno debajo de otro, desde el día
 * elegido y sumando los siguientes al bajar. Cada día va repartido en mañana,
 * tarde y noche, con el cliente, el servicio, el barbero, el estado y el
 * siguiente paso a mano. Cada fila sigue los mismos ajustes de tarjeta que la
 * rejilla del día.
 */

const NO_FILTERS: AgendaFilters = { stages: [], serviceIds: [] };
const AFTERNOON_FROM = 12 * 60;
const EVENING_FROM = 18 * 60;
/** Cuántos días se suman cada vez que se llega al final, y hasta cuántos. */
const DAYS_PER_STEP = 3;
const MAX_DAYS = 31;

export interface CalendarAgendaViewProps {
  branchId: string;
  /** El primer día de la lista. */
  date: Date;
  team: TeamFilter;
  ctx: ModelContext;
  /** Los filtros puestos (estado, servicio): solo se listan las citas que pasan, sin bloqueos. */
  filters?: AgendaFilters;
  /** Bloqueos que no se pintan (filtros «Vacaciones y ausencias» y «Bloqueos»). */
  hideBlock?: (block: TimeBlock) => boolean;
  /** Qué se busca: solo huecos, solo ausencias o bloqueos, o las citas que cumplen los filtros. */
  lens?: PeriodLens;
  /** Solo las citas enlazadas. */
  linkedOnly?: boolean;
  /** Tocar un hueco libre: agendar ahí. Sin permiso, no se pasa. */
  onFreeSlot?: (start: Date, barberId: string) => void;
  onClearFocus?: () => void;
  onOpenAppointment: (appointment: Appointment) => void;
  onNextStep: (appointment: Appointment) => void;
  onOpenBlock: (block: TimeBlock) => void;
  /** El clic derecho sobre una cita: sus acciones. */
  appointmentActions?: (appointment: Appointment) => readonly RowAction[];
  blockActions?: (block: TimeBlock, date: Date) => readonly RowAction[];
}

type AgendaItem = { minutes: number } & ({ appointment: Appointment } | { block: TimeBlock } | { gap: DayGap });

const dayKey = (date: Date): string => format(date, "yyyy-MM-dd");

/** Desde qué día va la lista. Abrir una cita de más abajo cambia el día de la agenda, pero la lista se queda donde estaba. */
function useAgendaStart(date: Date) {
  const key = dayKey(date);
  const [list, setList] = React.useState({ start: key, seen: key, opened: null as string | null, days: 1 });
  if (list.seen !== key) setList(list.opened === key ? { ...list, seen: key, opened: null } : { start: key, seen: key, opened: null, days: 1 });
  return {
    start: list.start,
    days: list.days,
    onOpen: (opened: string) => setList((current) => ({ ...current, opened })),
    onMore: () => setList((current) => ({ ...current, days: Math.min(MAX_DAYS, current.days + DAYS_PER_STEP) })),
  };
}

export function CalendarAgendaView({ branchId, date, team, ctx, filters = NO_FILTERS, hideBlock, lens, linkedOnly = false, onFreeSlot, onClearFocus, onOpenAppointment, onNextStep, onOpenBlock, appointmentActions, blockActions }: CalendarAgendaViewProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { start, days, onOpen, onMore } = useAgendaStart(date);
  const dates = Array.from({ length: days }, (_, index) => addDays(parseISO(start), index));
  const results = useQueries({
    queries: dates.map((day, index) => ({
      queryKey: calendarKeys.day(branchId, dayKey(day)),
      queryFn: ({ signal }: { signal: AbortSignal }) => calendarApi.day(branchId, dayKey(day), signal),
      // Cada minuto se pide el primer día; los demás, al volver a la pestaña o cuando algo cambia.
      ...(index === 0 ? agendaLive : { refetchOnWindowFocus: agendaLive.refetchOnWindowFocus }),
    })),
  });

  const ownBarberId = (ctx.access ?? FULL_CALENDAR_ACCESS).ownBarberId;
  const mode = lens?.mode ?? "load";
  const filtered = hasFilters(filters) || mode !== "load";
  const itemsOn = (data: CalendarDay, day: Date): AgendaItem[] => {
    const scoped = scopeDay(data, ownBarberId);
    const barbers = applyDayHours(ctx.catalog.barbers, day, data.hours);
    const shown = new Set(visibleBarbers(barbers, teamOnDay(barbers, team, day, scoped.appointments), day).map((barber) => barber.id));
    if (mode === "free") {
      return dayGaps({ day: scoped, catalog: ctx.catalog, barbers: barbers.filter((barber) => shown.has(barber.id)), date: day, now: ctx.now }).map((gap) => ({ minutes: minutesOfDay(gap.start), gap }));
    }
    // Las enlazadas se buscan dentro de su día: los días siguientes no vienen en `lens`.
    const linked = linkedOnly ? appointmentGroups(scoped.appointments) : null;
    return [
      ...scoped.appointments.filter((item) => mode !== "timeOff" && shown.has(item.barberId) && (!linked || linked.has(item.id)) && matchesFilters(item, filters, ctx.now, ctx.catalog)).map((appointment) => ({ minutes: minutesOfDay(appointmentStart(appointment)), appointment })),
      ...(mode !== "load" && mode !== "timeOff" ? [] : scoped.blocks.filter((block) => shown.has(block.barberId) && !hideBlock?.(block)).map((block) => ({ minutes: parseClock(block.startTime), block }))),
    ].sort((a, b) => a.minutes - b.minutes);
  };

  const loaded = dates.flatMap((day, index) => {
    const data = results[index].data;
    return data ? [{ day, items: itemsOn(data, day) }] : [];
  });
  const rows = loaded.reduce((sum, { items }) => sum + items.length, 0);
  const failed = results.some((result) => result.isError && !result.data);
  const loading = results.some((result) => !result.data && !result.isError);
  const pending = days < MAX_DAYS || loading || failed;
  const lazy = useLazyRows({
    total: rows,
    enabled: true,
    remote: {
      total: rows + DAYS_PER_STEP,
      hasMore: pending,
      loading,
      failed,
      onLoadMore: failed ? () => results.forEach((result) => result.isError && void result.refetch()) : onMore,
    },
  });

  const openAppointment = (appointment: Appointment) => {
    onOpen(appointment.start.slice(0, 10));
    onOpenAppointment(appointment);
  };
  const nextStepOf = (appointment: Appointment) => {
    // El cobro mira las otras citas del día abierto: el de otro día se cobra desde su cita.
    if (appointment.status === "seated" && appointment.start.slice(0, 10) !== dayKey(date)) return openAppointment(appointment);
    onNextStep(appointment);
  };

  return (
    <div className={cn("space-y-8", ctx.card?.vivid && "schedule-vivid")} data-testid="calendar-agenda">
      {loaded.map(({ day, items }) => {
        const isFirst = dayKey(day) === start;
        // El día elegido se dice aunque esté vacío; de los siguientes, solo los que tienen algo.
        if (items.length === 0 && !isFirst) return null;
        const title = capitalize(formatDate(day, { weekday: "long", day: "numeric", month: "long" }));
        const count = items.filter((item) => "appointment" in item).length;
        const summary = mode === "free" ? t("calendar.lens.gaps", { count: items.length }) : mode === "timeOff" ? t("calendar.lens.timeOffSpoken", { count: items.length }) : t("calendar.meta.appointments", { count });
        return (
          <section key={dayKey(day)} aria-label={title} className="space-y-4" data-testid={`calendar-agenda-day-${dayKey(day)}`}>
            <SectionHeader title={title} description={items.length > 0 ? summary : undefined} />
            {items.length === 0 ? (
              <AgendaEmpty filtered={filtered} onClearFocus={onClearFocus} />
            ) : (
              <DayParts items={items}>
                {(item) =>
                  "gap" in item ? (
                    <GapRow key={item.gap.id} gap={item.gap} ctx={ctx} onPick={onFreeSlot} />
                  ) : "block" in item ? (
                    <BlockRow key={item.block.id} block={item.block} day={day} ctx={ctx} onOpen={onOpenBlock} actions={blockActions?.(item.block, day) ?? []} />
                  ) : (
                    <AgendaRow key={item.appointment.id} appointment={item.appointment} ctx={ctx} onOpen={openAppointment} onNextStep={nextStepOf} actions={appointmentActions?.(item.appointment) ?? []} />
                  )
                }
              </DayParts>
            )}
          </section>
        );
      })}
      <LazyListSentinel lazy={lazy} noun={t("calendar.agenda.noun")} />
      {!pending && (
        <Text variant="caption" className="text-center">
          {t("calendar.agenda.until", { date: formatDate(dates[dates.length - 1], { day: "numeric", month: "long" }) })}
        </Text>
      )}
    </div>
  );
}

function AgendaEmpty({ filtered, onClearFocus }: { filtered: boolean; onClearFocus?: () => void }) {
  const t = useAppT();
  if (!filtered) return <EmptyState icon="calendar" title={t("calendar.agenda.empty")} description={t("calendar.agenda.emptyHint")} data-testid="calendar-agenda-empty" />;
  return (
    <EmptyState
      icon="calendar"
      title={t("calendar.pulse.focusEmpty")}
      description={t("calendar.pulse.focusEmptyHint")}
      action={onClearFocus ? <Button onClick={onClearFocus}>{t("calendar.pulse.clear")}</Button> : undefined}
      data-testid="calendar-agenda-focus-empty"
    />
  );
}

/** El día en mañana, tarde y noche; una parte sin nada no sale. */
function DayParts({ items, children }: { items: readonly AgendaItem[]; children: (item: AgendaItem) => React.ReactNode }) {
  const systemT = useT();
  const parts = [
    { id: "morning", label: systemT("schedule.morning"), items: items.filter((item) => item.minutes < AFTERNOON_FROM) },
    { id: "afternoon", label: systemT("schedule.afternoon"), items: items.filter((item) => item.minutes >= AFTERNOON_FROM && item.minutes < EVENING_FROM) },
    { id: "evening", label: systemT("schedule.evening"), items: items.filter((item) => item.minutes >= EVENING_FROM) },
  ].filter((part) => part.items.length > 0);
  return parts.map((part) => (
    <div key={part.id} role="group" aria-label={part.label} className="space-y-2">
      <Text variant="eyebrow">
        {part.label} · {part.items.length}
      </Text>
      <ListItemGroup records>{part.items.map(children)}</ListItemGroup>
    </div>
  ));
}

/** Un rato libre: tocarlo agenda ahí. */
function GapRow({ gap, ctx, onPick }: { gap: DayGap; ctx: ModelContext; onPick?: (start: Date, barberId: string) => void }) {
  const t = useAppT();
  return (
    <ListItem
      leading={<PersonAvatar name={gap.barber.name} avatarUrl={gap.barber.avatarUrl} />}
      title={`${t("calendar.free.title")} · ${durationLabel(gap.minutes)}`}
      description={[formatClockRange(gap.start, gap.end, ctx.intl), gap.barber.name].join(" · ")}
      onClick={onPick && (() => onPick(gap.start, gap.barber.id))}
    />
  );
}

/** Un bloqueo en su hora, para no leer como libre lo que está cerrado. Se abre igual que en la rejilla. */
function BlockRow({ block, day, ctx, onOpen, actions }: { block: TimeBlock; day: Date; ctx: ModelContext; onOpen: (block: TimeBlock) => void; actions: readonly RowAction[] }) {
  const t = useAppT();
  const title = t(BLOCK_CATEGORY_KEYS[block.category]);
  const range = formatClockRange(atMinutes(day, parseClock(block.startTime)), atMinutes(day, parseClock(block.endTime)), ctx.intl);
  return (
    <RowContextMenu rowLabel={title} actions={actions}>
      <div className="contents">
        <ListItem
          data-testid={`calendar-agenda-block-${block.id}`}
          className="bg-surface-muted/60"
          leading={<IconTile icon={<CalendarX2 />} size="sm" className="size-8" />}
          title={title}
          description={[range, findBarber(ctx.catalog, block.barberId)?.name, block.description].filter(Boolean).join(" · ")}
          badge={block.status === "pending" ? <TimeOffStatusBadge status="pending" /> : undefined}
          onClick={() => onOpen(block)}
        />
      </div>
    </RowContextMenu>
  );
}

interface AgendaRowProps {
  appointment: Appointment;
  ctx: ModelContext;
  onOpen: (appointment: Appointment) => void;
  onNextStep: (appointment: Appointment) => void;
  actions: readonly RowAction[];
}

/**
 * Una cita de la lista. Sale del mismo `toEvent` que la tarjeta de la rejilla,
 * así que los ajustes de «Cómo se ven las tarjetas» —qué cuenta, qué iconos,
 * de qué se tiñe y si el color es pastel o vivo— valen igual en las dos vistas.
 * Lo único propio de la lista es el barbero, que aquí no da la columna.
 */
function AgendaRow({ appointment, ctx, onOpen, onNextStep, actions }: AgendaRowProps) {
  const event = toEvent(appointment, ctx);
  const client = findClient(ctx.catalog, appointment.clientId);
  const barber = findBarber(ctx.catalog, appointment.barberId);
  const clientName = event.title;
  const serviceTint = !event.muted && event.fill === "category" && event.color !== undefined ? scheduleColorProps(event.color) : null;
  const tint = event.muted ? null : serviceTint ? serviceTint.className : event.fill === "tone" ? `schedule-tone-${event.tone ?? "neutral"}` : null;
  // Sin teñir, el servicio se reconoce por su punto de color, como en la tarjeta.
  const dot = tint === null && event.fill !== "category" && event.color !== undefined ? <ScheduleColorDot color={event.color} className="size-2.5" /> : null;
  const compact = useCompactViewport();
  // En el teléfono la línea se corta por el final: quién atiende va antes que el servicio y el precio.
  const description = [event.hideTime ? null : compact ? formatClock(appointmentStart(appointment), ctx.intl) : appointmentRange(appointment, ctx.intl), ...(compact ? [barber?.name.split(" ")[0], event.subtitle] : [event.subtitle, barber?.name]), appointment.guestName ? ctx.t("calendar.guest.of", { name: client?.name ?? "" }) : null].filter(Boolean).join(" · ");

  return (
    <RowContextMenu rowLabel={clientName} actions={actions}>
      <div className="contents">
        <ListItem
          className={cn(tint !== null && cn("schedule-pastel", tint), event.muted && "opacity-60")}
          style={serviceTint?.style}
          leading={<ClientAvatar client={appointment.guestName ? undefined : client} name={clientName} />}
          title={
            <span className="flex items-center gap-2">
              {dot}
              <span data-card-ink className={cn("truncate", event.muted && "line-through")}>
                {clientName}
              </span>
              {event.markers && event.markers.length > 0 && <ScheduleMarkers markers={event.markers} />}
              {/* En el teléfono el tipo de cliente se ve en la cita: aquí el nombre y la hora se leen enteros. */}
              {!compact && event.badge && client && client.type !== "walkin" && <ClientTypeBadge type={client.type} />}
            </span>
          }
          description={description || undefined}
          badge={event.status ? <AppointmentStatusBadge status={appointment.status} /> : undefined}
          actions={
            event.action ? (
              <Button size="sm" variant="outline" onClick={() => onNextStep(appointment)} aria-label={`${event.action.label}: ${clientName}`}>
                {event.action.label}
              </Button>
            ) : undefined
          }
          onClick={() => onOpen(appointment)}
        />
      </div>
    </RowContextMenu>
  );
}
