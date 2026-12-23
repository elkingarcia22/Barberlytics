import { router } from "expo-router";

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
}

export const newAppointment = ({ date, time, barberId, clientId, serviceIds }: NewAppointmentStart = {}): void =>
  router.push({ pathname: "/cita/nueva", params: { fecha: date, hora: time, barbero: barberId, cliente: clientId, servicios: serviceIds?.join(",") } });

export const newBlock = (date: string, barberId?: string): void => router.push({ pathname: "/cita/bloquear", params: { fecha: date, barbero: barberId } });
