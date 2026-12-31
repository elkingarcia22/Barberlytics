import type { ScheduleDrop, ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes, clamp, eventMinutes, eventSpan, isWorkingAt, minutesOfDay, occupiesSlot, rangesOverlap, snapMinutes } from "@/components/scheduling/scheduleUtils";

/** Las cuentas de la agenda del teléfono que no son de la web: páginas, huecos que se leen y a dónde cae un arrastre. */

/** Al arrastrar, la cita salta de cuarto en cuarto de hora, como en la web. */
export const DRAG_STEP_MINUTES = 15;
export const GUTTER = 60;
const TABLET_FROM = 600;
const COLUMN_MIN = 240;
const MAX_COLUMNS = 4;
/** Lado a lado en un teléfono: dos personas y el borde de la tercera, para que se vea que hay más. */
const SIDE_COLUMN = 136;

/** Una persona por página en el teléfono; de dos a cuatro en una tableta. */
export function columnsPerPage(width: number, resources: number): number {
  if (width < TABLET_FROM) return 1;
  return Math.max(1, Math.min(resources, MAX_COLUMNS, Math.floor((width - GUTTER) / COLUMN_MIN)));
}

/** Lo que mide cada columna lado a lado: si caben todas, se reparten el ancho. */
export function sideColumnWidth(width: number, gutter: number, count: number, scale = 1): number {
  return Math.max(Math.round(SIDE_COLUMN * scale), Math.floor((width - gutter) / Math.max(1, count)));
}

export type SlotState = "free" | "busy" | "off";

/** Libre, con algo encima o fuera de la jornada. Solo el libre se lee: «Libre de 4:00 a 4:30». */
export function slotState(resource: ScheduleResource, events: readonly ScheduleEvent[], minute: number, step: number, day?: Date): SlotState {
  const taken = events.some((event) => {
    const { start, end } = eventSpan(event, day);
    return occupiesSlot(event) && rangesOverlap(start, end, minute, minute + step);
  });
  if (taken) return "busy";
  return isWorkingAt(resource.workingHours, minute) ? "free" : "off";
}

/** A dónde cae una cita movida `delta` minutos, sin salirse de las horas visibles. `day`: el de la columna a la que pasa. */
export function dropAt(event: ScheduleEvent, delta: number, dayStart: number, dayEnd: number, resourceId = event.resourceId, day = event.start): ScheduleDrop {
  const duration = eventMinutes(event);
  const start = clamp(delta === 0 ? minutesOfDay(event.start) : snapMinutes(minutesOfDay(event.start) + delta, DRAG_STEP_MINUTES), dayStart, Math.max(dayStart, dayEnd - duration));
  return { resourceId, start: atMinutes(day, start), end: atMinutes(day, start + duration) };
}

/** Cómo queda al correr uno de sus bordes `delta` minutos: el otro no se mueve y nunca dura menos de un cuarto de hora. */
export function resizeAt(event: ScheduleEvent, edge: "start" | "end", delta: number, dayStart: number, dayEnd: number): ScheduleDrop {
  const start = minutesOfDay(event.start);
  const end = start + eventMinutes(event);
  const { resourceId } = event;
  if (delta === 0) return { resourceId, start: event.start, end: event.end };
  if (edge === "start") return { resourceId, start: atMinutes(event.start, clamp(snapMinutes(start + delta, DRAG_STEP_MINUTES), Math.min(dayStart, start), end - DRAG_STEP_MINUTES)), end: event.end };
  return { resourceId, start: event.start, end: atMinutes(event.start, clamp(snapMinutes(end + delta, DRAG_STEP_MINUTES), start + DRAG_STEP_MINUTES, Math.max(dayEnd, end))) };
}

/** Lo que se puede mover: ni propuestas, ni anuladas, ni cobradas. Un bloqueo que no se puede cambiar llega con `locked`. */
export const canMove = (event: ScheduleEvent): boolean => !event.ghost && !event.muted && !event.locked;
