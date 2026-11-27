import { peekAppointmentsOn } from "./handlers";
import { dateKey } from "./seed";

/** Una semana entera: en ella siempre abre algún día. */
const WEEK = 7;

/**
 * El primer día, a `days` días de hoy o después, en que la sede abre y tiene citas por atender («AAAA-MM-DD»).
 *
 * Las pruebas que necesitan citas de un día por venir no pueden contar con «pasado mañana»: la barbería de la
 * demo no abre los domingos y, según el día en que se corran, ese día cae cerrado y no trae ninguna. Lo dice la
 * propia semilla (sin generar ni guardar el día), así que vale aunque cambien los horarios del equipo.
 */
export function openDayFrom(days: number, branchId = "ma", now: Date = new Date()): string {
  for (let offset = days; offset < days + WEEK; offset++) {
    const day = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset));
    if (peekAppointmentsOn(branchId, day).some((item) => item.status === "scheduled" && !item.walkIn)) return day;
  }
  throw new Error(`La sede ${branchId} no abre ningún día de la semana a partir de ${days} días.`);
}
