import * as React from "react";
import { barberMenuActions, type BarberMenuHandlers } from "./barberMenu";
import { format } from "date-fns";
import { Clock } from "@/icons/glyphs/Clock";
import { Users } from "@/icons/glyphs/Users";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback";
import {
  ResourceDayGrid,
  type ScheduleDrop,
  type ScheduleDropIn,
  type ScheduleDropValidator,
  type ScheduleEvent,
  type ScheduleResourceAlert,
  type ScheduleSlot,
} from "@/components/scheduling";
import { hoursWithBlocks, minutesOfDay, parseClock } from "@/components/scheduling";
import type { RowAction } from "@/components/data-display";
import { WAITLIST_ZONE } from "./waitlistModel";
import { DEFAULT_CARD_PREFS } from "./calendarCardDefaults";
import { appointmentGroups, visitContinuations, appointmentStart, blockToEvent, isActive, matchesFilters, toEvent, toResource, visibleBarbers, type AgendaFilters, type ModelContext } from "./calendarModel";
import type { Appointment, CalendarDay, TeamFilter, TimeBlock } from "./types";
import { capitalize, cn } from "@/lib/utils";
import { EDGE_TO_EDGE } from "./compact/edgeToEdge";

/**
 * La vista Día: la rejilla por barbero con lo que se puede hacer desde ella
 * —agendar en un hueco, abrir una cita, moverla, estirarla— y el aviso de
 * «Nadie trabaja este día» cuando el filtro no deja a nadie en pantalla.
 *
 * Encima de la rejilla se pueden pintar propuestas (`extraEvents`): huecos
 * sugeridos o a dónde iría cada cita en un reacomodo. Son fantasmas: no se
 * arrastran y tocarlos es aceptar. Las citas que un plan movería se apagan
 * (`fadedIds`) para que se vea el antes y el después a la vez.
 *
 * En el teléfono la tira de la cabecera elige a quién ver: «Trabajando» y «Todo
 * el equipo» ponen varias columnas que se recorren de lado; un nombre, solo la suya.
 */

export interface CalendarDayViewProps extends BarberMenuHandlers {
  date: Date;
  team: TeamFilter;
  day: CalendarDay;
  ctx: ModelContext;
  now?: Date;
  /** Los filtros puestos (estado, servicio): las citas que no pasan se apagan. */
  filters?: AgendaFilters;
  /** Alto de cada media hora, en píxeles: la densidad elegida. */
  slotHeight?: number;
  /** El ancho de cada columna de barbero que se ajustó, en píxeles. */
  columnWidths?: Readonly<Record<string, number>>;
  /** Se ensanchó o estrechó una columna desde su cabecera; `null` la devuelve al ancho de siempre. */
  onColumnResize?: (barberId: string, width: number | null) => void;
  /** Propuestas que se dibujan encima de la agenda (huecos sugeridos, reacomodos). */
  extraEvents?: readonly ScheduleEvent[];
  /** Bloqueos que no se pintan (los filtros «Vacaciones y ausencias» y «Bloqueos»); siguen contando para huecos y choques. */
  hideBlock?: (block: TimeBlock) => boolean;
  /** Citas que una propuesta movería: se apagan mientras se decide. */
  fadedIds?: ReadonlySet<string>;
  /** Resaltar las citas enlazadas: cada grupo con un borde discontinuo de su color. */
  highlightLinks?: boolean;
  /** Avisos bajo el nombre de un barbero, por id («Hueco 15:00 · 2 en espera»). */
  alerts?: Readonly<Record<string, ScheduleResourceAlert>>;
  validateDrop?: ScheduleDropValidator;
  onDropRejected?: (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => void;
  /** Sin permiso para agendar, no se pasa y los huecos no responden. */
  onSlotClick?: (slot: ScheduleSlot) => void;
  onOpenAppointment: (appointment: Appointment) => void;
  /** Tocar un bloqueo: desde ahí se quita. */
  onOpenBlock?: (block: TimeBlock) => void;
  /** El clic derecho sobre una cita o un bloqueo: sus acciones. */
  appointmentActions?: (appointment: Appointment) => readonly RowAction[];
  blockActions?: (block: TimeBlock) => readonly RowAction[];
  /** Tocar una propuesta: aceptarla. */
  onAcceptProposal?: (event: ScheduleEvent) => void;
  onMove: (appointment: Appointment, drop: ScheduleDrop) => void;
  onResize: (appointment: Appointment, drop: ScheduleDrop) => void;
  /** Una cita se soltó sobre la lista de espera. Sin él, fuera de la rejilla no hay destino. */
  onReturnToWaitlist?: (appointment: Appointment) => void;
  /** Alguien de la lista de espera se soltó en un hueco. */
  onDropIn?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  dropInRef?: React.Ref<ScheduleDropIn>;
  /** Mover o alargar un bloqueo. */
  onChangeBlock?: (block: TimeBlock, event: ScheduleEvent, drop: ScheduleDrop) => void;
  /** Sin él (un barbero solo ve su columna) no se ofrece ver a todo el equipo. */
  onSeeAll?: () => void;
  /** Abre el horario de trabajo (el drawer del calendario). */
  onConfigureHours?: () => void;
  /** Pantalla chica: la rejilla va de borde a borde y hasta abajo, sin caja. */
  edgeToEdge?: boolean;
  /** Teléfono: columnas más angostas, para ver a dos personas y el borde de la tercera. */
  narrowColumns?: boolean;
}

const NARROW_COLUMN = "9rem";

const NO_FILTERS: AgendaFilters = { stages: [], serviceIds: [] };
const DEFAULT_START_HOUR = 6;
const DEFAULT_END_HOUR = 24;
const MIN_VISIBLE_HOURS = 8;

export function CalendarDayView({
  date,
  team,
  day,
  ctx,
  now,
  filters = NO_FILTERS,
  slotHeight,
  columnWidths,
  onColumnResize,
  extraEvents = [],
  hideBlock,
  fadedIds,
  highlightLinks = false,
  alerts,
  validateDrop,
  onDropRejected,
  onSlotClick,
  onOpenAppointment,
  onOpenBlock,
  appointmentActions,
  blockActions,
  onAcceptProposal,
  onMove,
  onResize,
  onChangeBlock,
  onReturnToWaitlist,
  onDropIn,
  dropInRef,
  onSeeAll,
  onConfigureHours,
  onBarberHours,
  onViewBarber,
  onEditBarber,
  onBlockBarber,
  onReflowBarber,
  edgeToEdge = false,
  narrowColumns = false,
}: CalendarDayViewProps) {
  const t = useAppT();
  const { locale } = useLocale();
  const barbers = React.useMemo(() => visibleBarbers(ctx.catalog.barbers, team, date), [ctx.catalog.barbers, team, date]);
  const byId = React.useMemo(() => new Map(day.appointments.map((item) => [item.id, item])), [day.appointments]);

  // Una sola persona ocupa todo el ancho: ahí no hace falta recortar nada.
  const narrow = narrowColumns && barbers.length > 1;
  const resources = React.useMemo(
    () =>
      barbers.map((barber) => {
        const resource = { ...toResource(barber, date, day.appointments, ctx, day.blocks), alert: alerts?.[barber.id] };
        return narrow ? { ...resource, name: barber.name.split(" ")[0], subtitle: undefined } : resource;
      }),
    [alerts, barbers, date, day.appointments, day.blocks, ctx, narrow]
  );
  // Las citas enlazadas llevan el icono de su grupo (y, resaltadas, su borde); cada una en su hueco.
  const groups = React.useMemo(() => appointmentGroups(day.appointments), [day.appointments]);
  const continuations = React.useMemo(() => visitContinuations(day.appointments), [day.appointments]);
  // Las canceladas y las que no llegaron se quedan en su hora, atenuadas; «Vista» las quita.
  const showClosed = (ctx.card ?? DEFAULT_CARD_PREFS).closed;
  const shown = React.useMemo(() => (showClosed ? day.appointments : day.appointments.filter(isActive)), [day.appointments, showClosed]);
  const events = React.useMemo<ScheduleEvent[]>(
    () => [
      ...shown.map((appointment) => {
        const group = groups.get(appointment.id);
        const event = toEvent(appointment, ctx, {
          faded: !matchesFilters(appointment, filters, ctx.now, ctx.catalog) || fadedIds?.has(appointment.id),
          group: group && { ...group, highlight: highlightLinks },
          continuesVisit: continuations.has(appointment.id),
        });
        // En una columna angosta, el tipo de cliente se ve al abrir la cita: aquí le quitaba el sitio al nombre.
        return narrow ? { ...event, badge: undefined } : event;
      }),
      ...day.blocks.filter((block) => !hideBlock?.(block)).map((block) => blockToEvent(block, date, ctx)),
      ...extraEvents,
    ],
    [shown, day.blocks, date, ctx, filters, fadedIds, extraEvents, groups, continuations, highlightLinks, hideBlock, narrow]
  );

  // La rejilla enseña la jornada real: de una hora antes de que abra el
  // primero a una hora después de que cierre el último (o de la última cita).
  const [startHour, endHour] = React.useMemo(() => {
    const ranges = resources.flatMap((resource) => resource.workingHours ?? []);
    const starts = [...ranges.map((range) => parseClock(range.start)), ...shown.map((item) => minutesOfDay(appointmentStart(item)))];
    const ends = [...ranges.map((range) => parseClock(range.end)), ...shown.map((item) => minutesOfDay(appointmentStart(item)) + item.durationMin)];
    const blocks = day.blocks.filter((block) => !hideBlock?.(block) && barbers.some((barber) => barber.id === block.barberId)).map((block) => blockToEvent(block, date, ctx));
    const withBlocks = (first: number, last: number) => {
      const hours = hoursWithBlocks(first, last, blocks);
      return [hours.startHour, hours.endHour];
    };
    if (starts.length === 0) return withBlocks(DEFAULT_START_HOUR, DEFAULT_END_HOUR);
    const first = Math.max(0, Math.floor(Math.min(...starts) / 60) - 1);
    const last = Math.min(24, Math.ceil(Math.max(...ends) / 60) + 1);
    return withBlocks(first, Math.min(24, Math.max(last, first + MIN_VISIBLE_HOURS)));
  }, [resources, shown, day.blocks, barbers, hideBlock, date, ctx]);

  const changeBlock = (event: ScheduleEvent, drop: ScheduleDrop) => {
    const block = day.blocks.find((item) => item.id === event.id);
    if (block) onChangeBlock?.(block, event, drop);
  };

  if (barbers.length === 0) {
    return (
      <EmptyState
        icon="users"
        title={t("calendar.nobody.title")}
        description={t("calendar.nobody.hint", { date: capitalize(format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: calendarLocale(locale) })) })}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            {onSeeAll && (
              <Button onClick={onSeeAll} data-testid="calendar-see-all">
                <Users /> {t("calendar.nobody.seeAll")}
              </Button>
            )}
            {onConfigureHours && (
              <Button variant="outline" onClick={onConfigureHours}>
                <Clock /> {t("calendar.nobody.configure")}
              </Button>
            )}
          </div>
        }
        data-testid="calendar-nobody"
      />
    );
  }

  return (
      <ResourceDayGrid
        // El estilo vivo de las tarjetas teñidas es un ajuste de la vista: lo activa una clase en la rejilla.
        className={cn(ctx.card?.vivid && "schedule-vivid", edgeToEdge && EDGE_TO_EDGE)}
        edgeToEdge={edgeToEdge}
        minColumnWidth={narrow ? NARROW_COLUMN : undefined}
        date={date}
        resources={resources}
        events={events}
        now={now}
        fill
        slotHeight={slotHeight}
        columnWidths={columnWidths}
        onColumnResize={onColumnResize}
        startHour={startHour}
        endHour={Math.min(24, endHour)}
        onSlotClick={onSlotClick}
        onEventClick={(event) => {
          if (event.ghost) {
            onAcceptProposal?.(event);
            return;
          }
          const appointment = byId.get(event.id);
          if (appointment) onOpenAppointment(appointment);
          const block = day.blocks.find((item) => item.id === event.id);
          if (block) onOpenBlock?.(block);
        }}
        eventActions={(event) => {
          const appointment = byId.get(event.id);
          if (appointment) return appointmentActions?.(appointment) ?? [];
          const block = day.blocks.find((item) => item.id === event.id);
          return block ? (blockActions?.(block) ?? []) : [];
        }}
        validateDrop={validateDrop}
        onDropRejected={onDropRejected}
        onEventMove={(event, drop) => {
          const appointment = byId.get(event.id);
          if (appointment) onMove(appointment, drop);
          else changeBlock(event, drop);
        }}
        onEventDropOut={
          onReturnToWaitlist &&
          ((event, zone) => {
            const appointment = byId.get(event.id);
            if (appointment && zone === WAITLIST_ZONE) onReturnToWaitlist(appointment);
          })
        }
        dropOutLabel={t("calendar.waitlist.dropHere")}
        onEventDropIn={onDropIn}
        dropInRef={dropInRef}
        onEventResize={(event, drop) => {
          const appointment = byId.get(event.id);
          if (appointment) onResize(appointment, drop);
          else changeBlock(event, drop);
        }}
        resourceActions={(resource) => {
          const barber = ctx.catalog.barbers.find((item) => item.id === resource.id);
          if (!barber) return [];
          return barberMenuActions(barber, t, { onViewBarber, onEditBarber, onBarberHours, onReflowBarber, onBlockBarber });
        }}
      />
  );
}
