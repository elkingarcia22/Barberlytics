import type { CalendarAccess } from "../calendarAccess";
import { isUnpaid } from "../calendarModel";
import type { Appointment } from "../types";

/** Lo que puede durar una cita, en minutos (lo mismo que acepta el servidor). */
export const DURATION_LIMITS = { min: 5, max: 600 } as const;

export const isValidDuration = (minutes: number | null): minutes is number => minutes !== null && Number.isInteger(minutes) && minutes >= DURATION_LIMITS.min && minutes <= DURATION_LIMITS.max;

/**
 * Qué se ajusta de una cita sin cerrar: el precio, quien puede tocar precios; la duración, quien puede
 * moverla (el barbero de comisión, solo mientras no ha llegado, igual que la hora).
 */
export function adjustable(appointment: Appointment, access: CalendarAccess): { price: boolean; duration: boolean } {
  if (!access.canEditAppointments || !isUnpaid(appointment)) return { price: false, duration: false };
  return { price: access.canEditPrices, duration: appointment.status === "scheduled" || !access.locksAfterCheckIn };
}
