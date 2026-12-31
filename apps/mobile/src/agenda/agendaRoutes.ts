import { router } from "expo-router";

import type { AgendaFocus } from "./agendaGrid";
import type { TimeOffFocus } from "./agendaPicks";
import type { AgendaView } from "./agendaPrefs";

/** A dónde lleva cada cosa de la agenda. La cita viaja con su día: el contrato la pide por fecha, no por id. */
export const openAppointment = (id: string, date: string): void => router.push({ pathname: "/agenda/[id]", params: { id, fecha: date } });
export const editAppointment = (id: string, date: string): void => router.push({ pathname: "/cita/[id]/editar", params: { id, fecha: date } });
export const payAppointment = (id: string, date: string): void => router.push({ pathname: "/cita/[id]/cobrar", params: { id, fecha: date } });

/** Lo que ya se sabe al crear una cita: el hueco que se tocó, el cliente de la ficha o la visita que se repite. */
export interface NewAppointmentStart {
  /** «2026-12-22». */
  date?: string;
  /** «15:30». */
  time?: string;
  barberId?: string;
  clientId?: string;
  serviceIds?: readonly string[];
  /** Viene de la lista de espera: al agendarla, deja de esperar. */
  waitlistId?: string;
}

export const newAppointment = ({ date, time, barberId, clientId, serviceIds, waitlistId }: NewAppointmentStart = {}): void =>
  router.push({ pathname: "/cita/nueva", params: { fecha: date, hora: time, barbero: barberId, cliente: clientId, servicios: serviceIds?.join(","), espera: waitlistId } });

export const newBlock = (date: string, barberId?: string): void => router.push({ pathname: "/cita/bloquear", params: { fecha: date, barbero: barberId } });

export const editBlock = (id: string): void => router.push({ pathname: "/cita/bloquear", params: { id } });

/** Qué se enseña al volver a la agenda: en qué vista, de quién, en qué momento y si se resaltan las enlazadas. */
export interface AgendaTarget {
  view?: AgendaView;
  barberId?: string;
  focus?: AgendaFocus;
  linked?: boolean;
  /** Una ausencia o un bloqueo, sin nada más. */
  timeOff?: TimeOffFocus;
}

/** Vuelve a la agenda en ese día. */
export const showInAgenda = (date: string, { view = "day", barberId, focus, linked, timeOff }: AgendaTarget = {}): void =>
  router.dismissTo({ pathname: "/agenda", params: { fecha: date, vista: view, barbero: barberId, momento: focus, enlazadas: linked ? "1" : undefined, ausencia: timeOff?.type === "absence" ? timeOff.id : undefined, bloqueo: timeOff?.type === "block" ? timeOff.id : undefined } });

export const openDayPanel = (date: string): void => router.push({ pathname: "/agenda/dia", params: { fecha: date } });
export const openAssistant = (date: string): void => router.push({ pathname: "/agenda/asistente", params: { fecha: date } });
export const openAgendaSearch = (): void => router.push("/agenda/buscar");
export const openAgendaSettings = (): void => router.push("/agenda/ajustes");

/** La lista de espera mira un día: con él se sabe a quién se le puede ofrecer ya un hueco. */
export const openWaitlist = (date: string): void => router.push({ pathname: "/agenda/espera", params: { fecha: date } });
export const addToWaitlist = (date: string): void => router.push({ pathname: "/cita/espera", params: { fecha: date } });

export const openTimeOff = (): void => router.push("/agenda/ausencias");
export const addAbsence = (date?: string): void => router.push({ pathname: "/cita/ausencia", params: { fecha: date } });
export const openAbsence = (id: string): void => router.push({ pathname: "/agenda/ausencia/[id]", params: { id } });
export const rejectAbsence = (id: string): void => router.push({ pathname: "/cita/rechazar", params: { id } });
export const openBlockReview = (id: string): void => router.push({ pathname: "/agenda/bloqueo/[id]", params: { id } });
