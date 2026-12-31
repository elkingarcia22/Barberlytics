import * as React from "react";
import { addDays, format } from "date-fns";
import { useQueries, type UseQueryResult } from "@tanstack/react-query";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { AgendaGridSkeleton } from "@/components/scheduling";
import { ErrorState } from "@/lib/query";
import { ResourceDayGrid, type ScheduleDrop, type ScheduleEvent, type ScheduleSlot } from "@/components/scheduling";
import type { RowAction } from "@/components/data-display";
import { calendarApi } from "./api";
import { calendarKeys } from "./queries";
import { agendaLive } from "./agendaLive";
import type { AgendaFilters, ModelContext } from "./calendarModel";
import { FULL_CALENDAR_ACCESS } from "./calendarAccess";
import { cn } from "@/lib/utils";
import { EDGE_TO_EDGE } from "./compact/edgeToEdge";
import { blockColumnId, weekAppointments, weekDaysOf, weekEvents, weekHours, weekResources, type WeekDay } from "./weekBarberModel";
import { FREE_SLOT_PREFIX } from "./freeSlots";
import { WEEK_DAYS, weekStartOf } from "./weekModel";
import type { Appointment, Barber, CalendarDay, TargetDay, TimeBlock } from "./types";

/**
 * La vista Semana cuando se mira a un solo barbero: su semana como agenda,
 * una columna por día y las horas hacia abajo, con las mismas tarjetas de la
 * vista Día. Tocar un hueco agenda ese día a esa hora; tocar una cita la abre.
 * Las citas se arrastran a otra hora u otro día y se estiran desde abajo, con
 * las mismas reglas de la vista Día: cada cambio se valida contra el día donde
 * cae (`TargetDay`), no contra el abierto en la agenda.
 */

export interface CalendarWeekBarberViewProps {
  branchId: string;
  date: Date;
  barber: Barber;
  ctx: ModelContext;
  now?: Date;
  filters?: AgendaFilters;
  slotHeight?: number;
  /** Pantalla chica: la rejilla va de borde a borde y hasta abajo, sin caja. */
  edgeToEdge?: boolean;
  /** Bloqueos que no se pintan (filtros «Vacaciones y ausencias» y «Bloqueos»). */
  hideBlock?: (block: TimeBlock) => boolean;
  /** Citas que se apagan (huecos, enlazadas, ausencias), además de las que no pasan `filters`. */
  isFaded?: (appointment: Appointment) => boolean;
  /** Lo que se pinta además de citas y bloqueos: huecos libres, ausencias por aprobar. */
  extraEvents?: (day: WeekDay) => readonly ScheduleEvent[];
  /** Sin permiso para agendar, no se pasa y los huecos no responden. */
  onSlotClick?: (slot: ScheduleSlot) => void;
  onOpenAppointment: (appointment: Appointment) => void;
  /** Tocar la cabecera de un día. */
  onSelectDay?: (date: Date) => void;
  onOpenBlock?: (block: TimeBlock, date: Date) => void;
  appointmentActions?: (appointment: Appointment) => readonly RowAction[];
  /** Si un destino vale; recibe el día donde caería y la cita tal como está. */
  validateDrop?: (event: ScheduleEvent, drop: ScheduleDrop, target: TargetDay, appointment?: Appointment) => string | null;
  onDropRejected?: (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => void;
  onMove?: (appointment: Appointment, drop: ScheduleDrop, target: TargetDay) => void;
  onResize?: (appointment: Appointment, drop: ScheduleDrop, target: TargetDay) => void;
  /** Mover o alargar un bloqueo. */
  onChangeBlock?: (block: TimeBlock, event: ScheduleEvent, drop: ScheduleDrop, target: TargetDay) => void;
  /** El clic derecho sobre un bloqueo. */
  blockActions?: (block: TimeBlock, date: Date) => readonly RowAction[];
}

const NO_FILTERS: AgendaFilters = { stages: [], serviceIds: [] };
/** Los siete días juntos: `null` hasta que llegan todos. Fuera del componente para que TanStack memorice el resultado. */
function combineWeek(results: readonly UseQueryResult<CalendarDay>[]) {
  const ready = results.every((result) => result.data);
  return {
    days: ready ? results.map((result) => result.data as CalendarDay) : null,
    error: results.find((result) => result.isError && !result.data)?.error ?? null,
    retry: () => results.forEach((result) => void result.refetch()),
  };
}

export function CalendarWeekBarberView({ branchId, date, barber, ctx, now, filters = NO_FILTERS, slotHeight, edgeToEdge = false, hideBlock, isFaded, extraEvents, onSlotClick, onOpenAppointment, onSelectDay, onOpenBlock, appointmentActions, validateDrop, onDropRejected, onMove, onResize, onChangeBlock, blockActions }: CalendarWeekBarberViewProps) {
  const t = useAppT();
  const { formatDate, weekStartsOn } = useLocale();
  const dates = React.useMemo(() => Array.from({ length: WEEK_DAYS }, (_, index) => addDays(weekStartOf(date, weekStartsOn), index)), [date, weekStartsOn]);
  const { days, error, retry } = useQueries({
    queries: dates.map((day) => {
      const key = format(day, "yyyy-MM-dd");
      return { ...agendaLive, queryKey: calendarKeys.day(branchId, key), queryFn: ({ signal }: { signal: AbortSignal }) => calendarApi.day(branchId, key, signal) };
    }),
    combine: combineWeek,
  });
  const access = ctx.access ?? FULL_CALENDAR_ACCESS;

  const week = React.useMemo<WeekDay[]>(() => (days ? weekDaysOf(dates, days, barber, access.ownBarberId) : []), [days, dates, barber, access.ownBarberId]);
  const resources = React.useMemo(
    () =>
      weekResources(week, { ctx, barberId: barber.id }, {
        name: (day) => formatDate(day, edgeToEdge ? { weekday: "short", day: "numeric" } : { weekday: "long", day: "numeric", month: "long" }),
        subtitle: (count) => t("calendar.meta.appointments", { count }),
      }),
    [week, ctx, barber.id, edgeToEdge, formatDate, t]
  );
  const appointments = React.useMemo(() => weekAppointments(week, barber.id), [week, barber.id]);
  const events = React.useMemo(
    () => [
      ...weekEvents(week, appointments, { ctx, barberId: barber.id, filters, hideBlock, isFaded, narrow: edgeToEdge }),
      ...week.flatMap((item) => (extraEvents?.(item) ?? []).map((event) => ({ ...event, id: `${event.id}@${item.key}`, resourceId: item.key }))),
    ],
    [appointments, week, barber.id, ctx, filters, hideBlock, isFaded, extraEvents, edgeToEdge]
  );
  const { startHour, endHour } = React.useMemo(() => weekHours(resources, appointments, events), [resources, appointments, events]);

  if (error) return <ErrorState error={error} onRetry={retry} />;
  if (!days) return <AgendaGridSkeleton columns={WEEK_DAYS} perDay />;

  const appointmentById = (id: string) => appointments.find((item) => item.id === id);
  const targetOf = (drop: ScheduleDrop): TargetDay | undefined => {
    const found = week.find(({ key }) => key === drop.resourceId);
    return found && { data: found.data, date: found.date };
  };
  // Las columnas son días: para la página, la cita sigue siendo de este barbero.
  const asBarber = <T extends { resourceId: string }>(value: T): T => ({ ...value, resourceId: barber.id });
  const withTarget = (event: ScheduleEvent, drop: ScheduleDrop, run: (appointment: Appointment, drop: ScheduleDrop, target: TargetDay) => void) => {
    const appointment = appointmentById(event.id);
    const target = targetOf(drop);
    if (appointment && target) run(appointment, asBarber(drop), target);
    const found = appointment ? undefined : blockById(event.id);
    if (found && target) onChangeBlock?.(found.block, asBarber(event), asBarber(drop), target);
  };
  const blockById = (id: string) => {
    for (const { key, date: day, data } of week) {
      const block = data.blocks.find((item) => blockColumnId(item, key) === id);
      if (block) return { block, day };
    }
    return undefined;
  };

  return (
    <ResourceDayGrid
      className={cn(ctx.card?.vivid && "schedule-vivid", edgeToEdge && EDGE_TO_EDGE)}
      edgeToEdge={edgeToEdge}
      date={dates[0]}
      resources={resources}
      events={events}
      now={now}
      fill
      slotHeight={slotHeight}
      startHour={startHour}
      endHour={endHour}
      onResourceClick={onSelectDay && ((resource) => resource.date && onSelectDay(resource.date))}
      // Las columnas son días: el hueco se agenda con este barbero.
      onSlotClick={onSlotClick && ((slot) => onSlotClick({ ...slot, resourceId: barber.id }))}
      onEventClick={(event) => {
        if (event.id.startsWith(FREE_SLOT_PREFIX)) {
          onSlotClick?.({ resourceId: barber.id, start: event.start, isWorking: true });
          return;
        }
        const appointment = appointmentById(event.id);
        if (appointment) {
          onOpenAppointment(appointment);
          return;
        }
        const found = blockById(event.id);
        if (found) onOpenBlock?.(found.block, found.day);
      }}
      eventActions={(event) => {
        const appointment = appointmentById(event.id);
        if (appointment) return appointmentActions?.(appointment) ?? [];
        const found = blockById(event.id);
        return found ? (blockActions?.(found.block, found.day) ?? []) : [];
      }}
      validateDrop={
        validateDrop &&
        ((event, drop) => {
          const appointment = appointmentById(event.id);
          const target = targetOf(drop);
          return target ? validateDrop(asBarber(event), asBarber(drop), target, appointment) : null;
        })
      }
      onDropRejected={onDropRejected}
      onEventMove={onMove && ((event, drop) => withTarget(event, drop, onMove))}
      onEventResize={onResize && ((event, drop) => withTarget(event, drop, onResize))}
    />
  );
}
