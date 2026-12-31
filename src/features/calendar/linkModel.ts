import { appointmentStart, isActive, linkedOf, newLinkId } from "./calendarModel";
import type { Appointment } from "./types";

/** Enlazar y separar citas a mano. La misma regla en la web y en la app. */

/** Una cita y el grupo en el que queda; `null`, suelta. */
export interface LinkChange {
  item: Appointment;
  linkId: string | null;
}

const sharesLink = (a: Appointment, b: Appointment): boolean => Boolean(a.linkId) && a.linkId === b.linkId;
const isReal = ({ item, linkId }: LinkChange): boolean => (item.linkId ?? null) !== linkId;

/** Con qué se puede enlazar una cita: las demás vivas del día que no van ya con ella, en orden. */
export const linkCandidates = (appointments: readonly Appointment[], current: Appointment): Appointment[] =>
  appointments
    .filter((item) => isActive(item) && item.id !== current.id && !sharesLink(current, item))
    .sort((a, b) => appointmentStart(a).getTime() - appointmentStart(b).getTime() || a.barberId.localeCompare(b.barberId));

/** Enlazar una cita con otra: si alguna ya tenía grupo, los dos grupos quedan en uno. `count`, cuántas van juntas. */
export function linkChanges(appointments: readonly Appointment[], appointment: Appointment, target: Appointment): { changes: LinkChange[]; count: number } {
  const linkId = appointment.linkId ?? target.linkId ?? newLinkId(appointment);
  const members = [appointment, target, ...appointments.filter((item) => isActive(item) && (sharesLink(item, appointment) || sharesLink(item, target)))];
  const unique = [...new Map(members.map((item) => [item.id, item])).values()];
  return { changes: unique.map((item) => ({ item, linkId })).filter(isReal), count: unique.length };
}

/** Sacar una cita de su grupo. Si solo quedaba otra, esa también queda suelta. */
export function unlinkChanges(appointments: readonly Appointment[], appointment: Appointment): LinkChange[] {
  const rest = linkedOf(appointments, appointment).filter((item) => item.id !== appointment.id);
  return [appointment, ...(rest.length === 1 ? rest : [])].map((item) => ({ item, linkId: null })).filter(isReal);
}
