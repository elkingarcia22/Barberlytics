import { isBefore, startOfDay } from "date-fns";
import { atMinutes, isWorkingAt } from "@/components/scheduling/scheduleUtils";
import { clashingAppointments, clashingBlocks, workingHoursOn } from "../calendarModel";
import type { Barber, CalendarDay } from "../types";

/** Las horas libres de un día, sin React: las leen `useDaySlots` en la web y «Crear cita» en la app móvil. */

/** Cada cuánto se ofrece una hora. */
export const SLOT_STEP_MINUTES = 15;

export interface FreeTime {
  /** Minutos del día: 900 = 3:00 p. m. */
  minute: number;
  start: Date;
  barberIds: readonly string[];
}

interface FreeTimesInput {
  data: Pick<CalendarDay, "appointments" | "blocks" | "hours">;
  day: Date;
  barbers: readonly Barber[];
  durationMin: number;
  now: Date;
  /** La cita que se está moviendo: no se estorba a sí misma. */
  excludeId?: string;
  /** Si a esa hora le falta algo que no es el barbero (un recurso especial ocupado). */
  isTaken?: (barberId: string, minute: number) => boolean;
}

/** Por cada hora, quiénes pueden: apaga lo pasado, lo que cae fuera de la jornada y lo que pisa otra cita o un bloqueo. */
export function freeTimes({ data, day, barbers, durationMin, now, excludeId, isTaken }: FreeTimesInput): FreeTime[] {
  if (isBefore(startOfDay(day), startOfDay(now))) return [];
  const byMinute = new Map<number, string[]>();
  for (const barber of barbers) {
    const hours = data.hours?.[barber.id] ?? workingHoursOn(barber, day);
    for (let minute = 0; minute + durationMin <= 24 * 60; minute += SLOT_STEP_MINUTES) {
      const to = minute + durationMin;
      if (!isWorkingAt(hours, minute) || !isWorkingAt(hours, to - 1)) continue;
      if (isBefore(atMinutes(day, minute), now)) continue;
      if (clashingAppointments(data.appointments, barber.id, day, minute, to, excludeId).length > 0) continue;
      if (clashingBlocks(data.blocks, barber.id, minute, to).length > 0) continue;
      if (isTaken?.(barber.id, minute)) continue;
      byMinute.set(minute, [...(byMinute.get(minute) ?? []), barber.id]);
    }
  }
  return [...byMinute.entries()].sort(([a], [b]) => a - b).map(([minute, barberIds]) => ({ minute, start: atMinutes(day, minute), barberIds }));
}

/** Mañana hasta las 12, tarde hasta las 6 y noche: las franjas de la reserva. */
export function windowOf(minute: number): "morning" | "afternoon" | "evening" {
  if (minute < 12 * 60) return "morning";
  if (minute < 18 * 60) return "afternoon";
  return "evening";
}
