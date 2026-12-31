import { addDays, differenceInMinutes, isSameDay, startOfDay } from "date-fns";
import type { ScheduleEvent, ScheduleResource, ScheduleWorkingHours, ShiftRow } from "./scheduleTypes";

/**
 * Las cuentas sin JSX de la agenda: minutos del día, franjas de trabajo,
 * solapes y ocupación. Viven aparte para que la rejilla de día, la de mes y
 * la pantalla compartan exactamente las mismas reglas y se puedan probar solas.
 */

/** Alto de una franja de `slotMinutes` en la rejilla, en píxeles (densidad «normal»). */
export const SLOT_HEIGHT_PX = 56;

/**
 * Las tres densidades de la rejilla: cuántos píxeles ocupa una franja.
 * Compacta para ver la jornada entera de un vistazo, amplia para leer cada
 * tarjeta con calma.
 */
export const SCHEDULE_DENSITIES = { compact: 40, normal: SLOT_HEIGHT_PX, wide: 72 } as const;
export type ScheduleDensity = keyof typeof SCHEDULE_DENSITIES;

/**
 * El ancho de una columna de recurso cuando quien mira la ajusta, en píxeles.
 * Sin ajuste cada columna mide `SCHEDULE_COLUMN_DEFAULT` y se reparte lo que
 * sobre; con ajuste, lo que diga, entre estos dos topes.
 */
export const SCHEDULE_COLUMN_MIN_PX = 96;
export const SCHEDULE_COLUMN_MAX_PX = 640;
export const SCHEDULE_COLUMN_DEFAULT = "11rem";

/** Un ancho de columna dentro de los topes, redondeado al píxel. */
export const clampColumnWidth = (width: number): number =>
  Number.isFinite(width) ? Math.round(Math.min(SCHEDULE_COLUMN_MAX_PX, Math.max(SCHEDULE_COLUMN_MIN_PX, width))) : SCHEDULE_COLUMN_MIN_PX;

/** La pista de la rejilla de una columna: fija si se ajustó, flexible si no. */
export const columnTrack = (width: number | undefined): string => (width === undefined ? `minmax(${SCHEDULE_COLUMN_DEFAULT}, 1fr)` : `${clampColumnWidth(width)}px`);

/** Cuántos colores tiene la paleta categórica de la agenda (`schedule.css`). */
export const SCHEDULE_COLOR_COUNT = 12;

/** La clase que fija el matiz de la paleta categórica para un índice cualquiera (da la vuelta al pasar de 12). */
export const scheduleColorClass = (index: number): string => `schedule-color-${(((Math.trunc(index) - 1) % SCHEDULE_COLOR_COUNT) + SCHEDULE_COLOR_COUNT) % SCHEDULE_COLOR_COUNT + 1}`;

/** Minutos desde la medianoche. */
export const minutesOfDay = (date: Date): number => date.getHours() * 60 + date.getMinutes();

/** La misma fecha con la hora puesta en `minutes` desde la medianoche. */
export function atMinutes(day: Date, minutes: number): Date {
  const next = startOfDay(day);
  next.setMinutes(minutes);
  return next;
}

/** «09:30» → 570. Una cadena que no cuadra vale 0. */
export function parseClock(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return 0;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Redondea a la franja más cercana. */
export const snapMinutes = (minutes: number, step: number): number => Math.round(minutes / step) * step;

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/** Las franjas de la rejilla, en minutos desde la medianoche. */
export function slotMinutes(startHour: number, endHour: number, step: number): number[] {
  const from = clamp(Math.trunc(startHour), 0, 23) * 60;
  const to = clamp(Math.trunc(endHour), 1, 24) * 60;
  const count = Math.max(1, Math.floor((to - from) / step));
  return Array.from({ length: count }, (_, index) => from + index * step);
}

/** Si el recurso trabaja en el minuto dado. Sin franjas, no trabaja. */
export function isWorkingAt(hours: readonly ScheduleWorkingHours[] | undefined, minute: number): boolean {
  if (!hours || hours.length === 0) return false;
  return hours.some((range) => minute >= parseClock(range.start) && minute < parseClock(range.end));
}

/** Minutos de jornada de un recurso ese día. */
export function workingMinutes(hours: readonly ScheduleWorkingHours[] | undefined): number {
  if (!hours) return 0;
  return hours.reduce((total, range) => total + Math.max(0, parseClock(range.end) - parseClock(range.start)), 0);
}

/** El primer minuto en que alguien de la lista trabaja, o `null` si nadie. */
export function earliestWorkingMinute(resources: readonly ScheduleResource[]): number | null {
  const starts = resources.flatMap((resource) => (resource.workingHours ?? []).map((range) => parseClock(range.start)));
  return starts.length > 0 ? Math.min(...starts) : null;
}

export const eventMinutes = (event: ScheduleEvent): number => Math.max(5, differenceInMinutes(event.end, event.start));

const DAY_MINUTES = 24 * 60;

/** Un tramo en minutos desde la medianoche de su día. */
export interface MinuteSpan {
  start: number;
  end: number;
}

/** Lo que un evento ocupa de ese día: una ausencia de varios días lo ocupa entero en los de en medio. */
export function eventSpan(event: ScheduleEvent, day: Date = event.start): MinuteSpan {
  if (isSameDay(event.start, event.end)) {
    const start = minutesOfDay(event.start);
    return { start, end: start + eventMinutes(event) };
  }
  return { start: isSameDay(event.start, day) ? minutesOfDay(event.start) : 0, end: isSameDay(event.end, day) ? minutesOfDay(event.end) : DAY_MINUTES };
}

/**
 * Las horas visibles, ampliadas para que se vea un bloqueo que cae del todo fuera de ellas. Uno que las cruza no las
 * amplía, solo se corta: si no, un bloqueo de todo el día estiraría la agenda a 24 horas.
 */
export function hoursWithBlocks(startHour: number, endHour: number, events: readonly ScheduleEvent[]): { startHour: number; endHour: number } {
  const outside = events
    .filter((event) => event.kind === "block")
    .map((event) => eventSpan(event))
    .filter(({ start, end }) => !rangesOverlap(start, end, startHour * 60, endHour * 60));
  return {
    startHour: Math.min(startHour, ...outside.map(({ start }) => Math.floor(start / 60))),
    endHour: Math.min(24, Math.max(endHour, ...outside.map(({ end }) => Math.ceil(end / 60)))),
  };
}

/** Dos tramos se pisan si uno empieza antes de que el otro termine. */
export const rangesOverlap = (aStart: number, aEnd: number, bStart: number, bEnd: number): boolean => aStart < bEnd && bStart < aEnd;

/** Lo que ya ocupa sitio en una columna: ni propuestas ni anuladas. */
export const occupiesSlot = (event: ScheduleEvent): boolean => !event.ghost && !event.muted;

/**
 * Los eventos de una columna que se pisan con el tramo dado. Las propuestas y
 * las citas anuladas no cuentan; `excludeId` deja fuera la cita que se está
 * moviendo. Sirve para decir «ahí no cabe» antes de soltar.
 */
export function findConflicts(events: readonly ScheduleEvent[], resourceId: string, start: Date, end: Date, excludeId?: string): ScheduleEvent[] {
  return events.filter(
    (event) =>
      event.resourceId === resourceId &&
      event.id !== excludeId &&
      occupiesSlot(event) &&
      rangesOverlap(event.start.getTime(), event.end.getTime(), start.getTime(), end.getTime())
  );
}

/** Los eventos que caen en un día y en una columna, por hora de inicio. Uno de varios días sale en todos. */
export function eventsForResource(events: readonly ScheduleEvent[], day: Date, resourceId: string): ScheduleEvent[] {
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);
  return events
    .filter((event) => event.resourceId === resourceId && (isSameDay(event.start, day) || (event.start < dayEnd && event.end > dayStart)))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

export interface EventLayout {
  event: ScheduleEvent;
  /** Porcentaje desde arriba de la columna. */
  top: number;
  /** Alto en porcentaje de la columna. */
  height: number;
  /** Lo que se ve de él, en minutos desde la medianoche: lo que cae fuera de las horas visibles se corta. */
  visible: MinuteSpan;
  column: number;
  columns: number;
}

/**
 * Coloca los eventos de una columna: arriba y alto en porcentaje del día
 * visible y, cuando dos se pisan, una subcolumna para cada uno. Un bloqueo
 * libre va detrás, a todo el ancho; uno que cae encima de citas (una ausencia
 * aprobada con citas aún sin mover) toma la mitad izquierda y esas citas la
 * derecha, para que los textos no se monten. Las propuestas van a todo el
 * ancho, encima. Un bloqueo que cruza el borde visible se corta y uno que
 * queda del todo fuera no se dibuja. `day` es el día de la columna: hace falta
 * si puede haber eventos de varios días.
 */
export function layoutEvents(events: readonly ScheduleEvent[], dayStart: number, dayEnd: number, day?: Date): EventLayout[] {
  const total = dayEnd - dayStart;
  if (total <= 0) return [];
  const isShown = (event: ScheduleEvent) => {
    if (event.kind !== "block") return true;
    const { start, end } = eventSpan(event, day);
    return rangesOverlap(start, end, dayStart, dayEnd);
  };
  const sorted = events.filter(isShown).sort((a, b) => a.start.getTime() - b.start.getTime());
  const isCard = (event: ScheduleEvent) => event.kind !== "block" && !event.ghost;
  const overlaps = (a: ScheduleEvent, b: ScheduleEvent) => a.start.getTime() < b.end.getTime() && b.start.getTime() < a.end.getTime();
  const cards = sorted.filter(isCard);
  // Los bloqueos que pisan citas: comparten la columna con ellas en vez de ir detrás.
  const sharing = sorted.filter((event) => event.kind === "block" && !event.ghost && cards.some((card) => overlaps(card, event)));

  const groups: ScheduleEvent[][] = [];
  let current: ScheduleEvent[] = [];
  let groupEnd = Number.NEGATIVE_INFINITY;
  for (const event of sorted) {
    // Los bloqueos y las propuestas no reparten sitio entre citas: van aparte.
    if (!isCard(event)) {
      groups.push([event]);
      continue;
    }
    const start = event.start.getTime();
    if (current.length > 0 && start < groupEnd) {
      current.push(event);
      groupEnd = Math.max(groupEnd, event.end.getTime());
      continue;
    }
    if (current.length > 0) groups.push(current);
    current = [event];
    groupEnd = event.end.getTime();
  }
  if (current.length > 0) groups.push(current);

  return groups.flatMap((group) =>
    group.map((event, index) => {
      const span = eventSpan(event, day);
      const visible = { start: clamp(span.start, dayStart, dayEnd), end: clamp(span.end, dayStart, dayEnd) };
      const top = ((visible.start - dayStart) / total) * 100;
      const height = ((visible.end - visible.start) / total) * 100;
      const place = (column: number, columns: number) => ({ event, top, height: Math.max(height, 2), visible, column, columns });
      if (event.ghost) return place(0, 1);
      if (event.kind === "block") return sharing.includes(event) ? place(0, 2) : place(0, 1);
      // Una cita bajo un bloqueo pasa a la mitad derecha (con sus subcolumnas dentro).
      return sharing.some((block) => overlaps(block, event)) ? place(group.length + index, group.length * 2) : place(index, group.length);
    })
  );
}

/** Minutos reservados con citas (no bloqueos) sobre minutos de jornada; `null` sin jornada. */
export function occupancyRate(events: readonly ScheduleEvent[], hours: readonly ScheduleWorkingHours[] | undefined): number | null {
  const capacity = workingMinutes(hours);
  if (capacity === 0) return null;
  const booked = events.filter((event) => event.kind !== "block" && occupiesSlot(event)).reduce((sum, event) => sum + eventMinutes(event), 0);
  return clamp(booked / capacity, 0, 1);
}

/** Porcentaje de la columna al que cae la línea de «ahora», o `null` si queda fuera. */
export function nowPercent(now: Date, day: Date, dayStart: number, dayEnd: number): number | null {
  if (!isSameDay(now, day)) return null;
  const minute = minutesOfDay(now);
  if (minute < dayStart || minute > dayEnd) return null;
  return ((minute - dayStart) / (dayEnd - dayStart)) * 100;
}

/** «10:30» en el idioma indicado. */
export function formatClock(date: Date, intlLocale: string): string {
  return new Intl.DateTimeFormat(intlLocale, { hour: "numeric", minute: "2-digit" }).format(date);
}

/** «10:30 – 11:00». */
export function formatClockRange(start: Date, end: Date, intlLocale: string): string {
  return `${formatClock(start, intlLocale)} – ${formatClock(end, intlLocale)}`;
}

/** Iniciales para el avatar: «Andrés Beltrán» → «AB». */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Horas de la semana de una fila, con un decimal. */
export function weekHours(row: Pick<ShiftRow, "days">): number {
  const minutes = row.days.reduce((sum, day) => sum + (day.range ? Math.max(0, parseClock(day.range.end) - parseClock(day.range.start)) : 0), 0);
  return Math.round((minutes / 60) * 10) / 10;
}
