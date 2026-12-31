import { format, isBefore, startOfDay } from "date-fns";
import { findBarber, servicesMinutes, toLocalIso } from "../calendarModel";
import type { Appointment, AppointmentInput, CalendarCatalog, RepeatRule, Service } from "../types";
import { barberPrice } from "./barberPrice";

/**
 * Agendar a varias personas de una vez. Se arma una a la vez en el panel; las demás esperan aquí,
 * completas o a medias, y se guardan todas juntas o ninguna.
 */

/** Lo elegido para una persona. */
export interface CreatePerson {
  clientId: string;
  /** El invitado del cliente al que se atiende; `null` si es para el propio cliente. */
  guestId: string | null;
  serviceIds: string[];
  barberId: string;
  start: Date | null;
  walkIn: boolean;
  repeat: RepeatRule;
  repeatUntil: Date | null;
  notes: string;
}

export type MissingField = "client" | "services" | "barber" | "start" | "repeatUntil";

/** Otra persona, en blanco. Quien agenda en su columna la recibe con su barbero puesto. */
export const blankPerson = (barberId = ""): CreatePerson => ({ clientId: "", guestId: null, serviceIds: [], barberId, start: null, walkIn: false, repeat: "none", repeatUntil: null, notes: "" });

/** Lo que le falta para poder agendarla, en el orden en que se pregunta. */
export function missingOf({ clientId, serviceIds, barberId, start, repeat, repeatUntil }: CreatePerson): MissingField[] {
  const noEnd = repeat !== "none" && (!repeatUntil || (start !== null && isBefore(repeatUntil, startOfDay(start))));
  const checks: [MissingField, boolean][] = [
    ["client", !clientId],
    ["services", serviceIds.length === 0],
    ["barber", !barberId],
    ["start", !start],
    ["repeatUntil", noEnd],
  ];
  return checks.filter(([, missing]) => missing).map(([field]) => field);
}

export const servicesOf = (catalog: CalendarCatalog, serviceIds: readonly string[]): Service[] =>
  serviceIds.map((id) => catalog.services.find((item) => item.id === id)).filter((item): item is Service => Boolean(item));

export const personPrice = (catalog: CalendarCatalog, person: CreatePerson): number => barberPrice(findBarber(catalog, person.barberId || null), servicesOf(catalog, person.serviceIds));

export interface PersonInputOptions {
  force: boolean;
  /** La persona que vino de la lista de espera. */
  waiting?: { clientId?: string; waitlistId?: string } | null;
}

/** Lo que se manda a guardar por cada persona. */
export function personInput(person: CreatePerson, { force, waiting }: PersonInputOptions): AppointmentInput {
  return {
    clientId: person.clientId,
    guestId: person.guestId,
    barberId: person.barberId,
    serviceIds: person.serviceIds,
    start: person.start ? toLocalIso(person.start) : "",
    walkIn: person.walkIn,
    repeat: person.repeat,
    repeatUntil: person.repeat !== "none" && person.repeatUntil ? format(person.repeatUntil, "yyyy-MM-dd") : undefined,
    requestedBarberId: person.walkIn ? null : person.barberId || null,
    notes: person.notes.trim() || null,
    force,
    // Si se cambió de cliente, quien esperaba sigue esperando.
    waitlistId: person.clientId === waiting?.clientId ? waiting.waitlistId : undefined,
  };
}

/** Las demás personas como citas de la agenda: su hora ya no se ofrece a la que se está armando. */
export function heldAppointments(people: readonly CreatePerson[], catalog: CalendarCatalog, branchId: string): Appointment[] {
  return people.flatMap((person, index) => {
    if (!person.start || !person.barberId || person.serviceIds.length === 0) return [];
    return [
      {
        id: `create-person-${index}`,
        branchId,
        clientId: person.clientId,
        guestId: person.guestId,
        barberId: person.barberId,
        requestedBarberId: person.barberId,
        serviceIds: person.serviceIds,
        products: [],
        start: toLocalIso(person.start),
        durationMin: servicesMinutes(servicesOf(catalog, person.serviceIds)),
        status: "scheduled",
        barberReady: false,
        walkIn: person.walkIn,
        source: "internal",
        repeat: "none",
        seriesId: null,
        notes: null,
        createdAt: "",
        createdBy: "",
        history: [],
        payment: null,
      },
    ];
  });
}

/** A cuál de las personas rechazó el servidor (`details.index`); `null` si no lo dice. */
export function rejectedIndex(details: unknown): number | null {
  const index = details && typeof details === "object" && "index" in details ? details.index : null;
  return typeof index === "number" ? index : null;
}
