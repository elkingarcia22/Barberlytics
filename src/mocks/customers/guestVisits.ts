import { db } from "../db";
import type { MockAppointmentStatus } from "../calendar/seed";
import type { MockCustomerAppointment, MockGuest } from "./seed";

/**
 * Las visitas de cada invitado. Salen de las citas de la agenda que se hicieron para él (`guestId`). Las que ya
 * traía la semilla se toman del historial del titular: así el número que se lee y la lista dicen lo mismo.
 */

type GuestVisitStatus = MockCustomerAppointment["status"];

export interface MockGuestVisit {
  id: string;
  service: string;
  start: string;
  barberId: string | null;
  status: GuestVisitStatus;
}

export interface MockGuestView extends Omit<MockGuest, "visits"> {
  visits: number;
  appointments: MockGuestVisit[];
}

const STATUS: Partial<Record<MockAppointmentStatus, GuestVisitStatus>> = { paid: "completed", cancelled: "cancelled", no_show: "no_show", missed: "no_show" };

const serviceNames = (ids: readonly string[]): string => ids.map((id) => db.services.items.find((item) => item.id === id)?.name ?? "").filter(Boolean).join(" + ");

function agendaVisits(clientId: string, guestId: string): MockGuestVisit[] {
  return db.calendar.appointments
    .filter((item) => item.clientId === clientId && item.guestId === guestId)
    .map((item) => ({ id: item.id, service: serviceNames(item.serviceIds), start: item.start, barberId: item.barberId, status: STATUS[item.status] ?? "scheduled" }));
}

/** Los invitados con sus citas, de la más nueva a la más vieja; `visits` cuenta solo las atendidas. */
export function guestViews(clientId: string, guests: readonly MockGuest[], history: readonly MockCustomerAppointment[]): MockGuestView[] {
  let pool = history.filter((item) => item.status === "completed");
  return guests.map((guest) => {
    const past = pool.slice(0, guest.visits).map(({ id, service, start, barberId, status }) => ({ id, service, start, barberId, status }));
    pool = pool.slice(guest.visits);
    const appointments = [...agendaVisits(clientId, guest.id), ...past].sort((a, b) => b.start.localeCompare(a.start));
    return { id: guest.id, name: guest.name, relation: guest.relation, visits: appointments.filter((item) => item.status === "completed").length, appointments };
  });
}
