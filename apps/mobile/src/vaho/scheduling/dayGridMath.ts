import type { ScheduleDrop, ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes, clamp, eventMinutes, isWorkingAt, minutesOfDay, occupiesSlot, rangesOverlap, snapMinutes } from "@/components/scheduling/scheduleUtils";

/** Las cuentas de la agenda del teléfono que no son de la web: páginas, huecos que se leen y a dónde cae un arrastre. */

/** Al arrastrar, la cita salta de cuarto en cuarto de hora, como en la web. */
export const DRAG_STEP_MINUTES = 15;
export const GUTTER = 60;
const TABLET_FROM = 600;
const COLUMN_MIN = 240;
const MAX_COLUMNS = 4;

/** Una persona por página en el teléfono; de dos a cuatro en una tableta. */
export function columnsPerPage(width: number, resources: number): number {
  if (width < TABLET_FROM) return 1;
  return Math.max(1, Math.min(resources, MAX_COLUMNS, Math.floor((width - GUTTER) / COLUMN_MIN)));
}

export type SlotState = "free" | "busy" | "off";

/** Libre, con algo encima o fuera de la jornada. Solo el libre se lee: «Libre de 4:00 a 4:30». */
export function slotState(resource: ScheduleResource, events: readonly ScheduleEvent[], minute: number, step: number): SlotState {
  const taken = events.some((event) => {
    const start = minutesOfDay(event.start);
    return occupiesSlot(event) && rangesOverlap(start, start + eventMinutes(event), minute, minute + step);
  });
  if (taken) return "busy";
  return isWorkingAt(resource.workingHours, minute) ? "free" : "off";
}

/** A dónde cae una cita movida `delta` minutos, sin salirse de las horas visibles. */
export function dropAt(event: ScheduleEvent, delta: number, dayStart: number, dayEnd: number, resourceId = event.resourceId): ScheduleDrop {
  const duration = eventMinutes(event);
  const start = clamp(delta === 0 ? minutesOfDay(event.start) : snapMinutes(minutesOfDay(event.start) + delta, DRAG_STEP_MINUTES), dayStart, Math.max(dayStart, dayEnd - duration));
  return { resourceId, start: atMinutes(event.start, start), end: atMinutes(event.start, start + duration) };
}

/** Lo que se puede mover: ni bloqueos, ni propuestas, ni anuladas, ni cobradas. */
export const canMove = (event: ScheduleEvent): boolean => event.kind !== "block" && !event.ghost && !event.muted && !event.locked;
