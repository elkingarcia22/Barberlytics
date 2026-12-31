import type { Absence } from "@/features/team/absenceTypes";
import { isActive } from "../calendarModel";
import type { Appointment, Client, ClientType } from "../types";

/** Lo que el panel del día cuenta, sin interfaz. */

export interface DayClient {
  clientId: string;
  /** Su primera cita del día (la que dice a qué hora llega). */
  first: Appointment;
  /** Cuántas citas vivas tiene ese día. */
  count: number;
}

/** Los clientes del día, uno por persona, en el orden en que llegan; sin las citas canceladas ni las de quien no vino. */
export function clientsOf(appointments: readonly Appointment[]): DayClient[] {
  const byClient = new Map<string, { first: Appointment; count: number }>();
  for (const appointment of [...appointments].sort((a, b) => a.start.localeCompare(b.start))) {
    if (!isActive(appointment)) continue;
    const seen = byClient.get(appointment.clientId);
    byClient.set(appointment.clientId, seen ? { ...seen, count: seen.count + 1 } : { first: appointment, count: 1 });
  }
  return [...byClient.entries()].map(([clientId, item]) => ({ clientId, ...item }));
}

export type DayClientOrder = "arrival" | "az" | "za";

/** Los clientes del día de un tipo (o de todos), por hora de llegada o por nombre. */
export function arrangeClients<T extends { client?: Pick<Client, "name" | "type"> }>(clients: readonly T[], type: ClientType | "all", order: DayClientOrder): T[] {
  const shown = type === "all" ? [...clients] : clients.filter((item) => item.client?.type === type);
  if (order === "arrival") return shown;
  const byName = (a: T, b: T) => (a.client?.name ?? "").localeCompare(b.client?.name ?? "", undefined, { sensitivity: "base" });
  return shown.sort((a, b) => (order === "az" ? byName(a, b) : byName(b, a)));
}

/** Quién falta ese día («2026-12-24»), sin las rechazadas. Con alcance propio (los barberos), solo lo suyo. */
export function absencesOn(absences: readonly Absence[], dateKey: string, ownBarberId: string | null): Absence[] {
  return absences.filter((item) => item.status !== "rejected" && item.startDate <= dateKey && dateKey <= item.endDate && (!ownBarberId || item.memberId === ownBarberId));
}
