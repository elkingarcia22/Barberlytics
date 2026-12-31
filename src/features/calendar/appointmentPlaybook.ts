import { pulseGroup } from "./pulseModel";
import type { CalendarAccess } from "./calendarAccess";
import type { Appointment, AppointmentStatus } from "./types";

/**
 * Qué toca hacer con una cita según dónde va: la acción principal, las que
 * la acompañan y las que quedan en el menú. Es lo que hace que el panel de
 * una cita tarde ponga delante «Llamar» y el de una en silla, «Cobrar».
 */

export type AppointmentStage = "late" | "upcoming" | "waiting" | "seated" | "toCollect" | "paid" | "noShow" | "cancelled" | "missed";

export type AppointmentActionId = "call" | "message" | "checkIn" | "seat" | "pay" | "ready" | "rebook" | "edit" | "noShow" | "cancel";

export interface AppointmentPlaybook {
  stage: AppointmentStage;
  /** Lo primero que se ofrece; el primero de la lista es el botón principal. */
  primary: AppointmentActionId[];
  /** Lo que se puede hacer además, a la vista pero sin competir. */
  secondary: AppointmentActionId[];
  /** Lo que se hace rara vez o no tiene vuelta atrás: al menú. */
  more: AppointmentActionId[];
}

export function appointmentStage(appointment: Appointment, now: Date | undefined): AppointmentStage {
  if (appointment.status === "cancelled") return "cancelled";
  if (appointment.status === "no_show") return "noShow";
  if (appointment.status === "missed") return "missed";
  return pulseGroup(appointment, now) ?? "upcoming";
}

/** Lo que el rol deja hacer con las citas; sin esto, todo. */
export type AppointmentPermissions = Pick<CalendarAccess, "canCreateAppointments" | "canEditAppointments">;

export interface PlaybookOptions {
  hasPhone: boolean;
  access?: AppointmentPermissions;
}

/** Llamar y escribir no cambian la cita; agendar la próxima es crear; todo lo demás, editarla. */
function isAllowed(action: AppointmentActionId, access: AppointmentPermissions | undefined): boolean {
  if (!access || action === "call" || action === "message") return true;
  return action === "rebook" ? access.canCreateAppointments : access.canEditAppointments;
}

const CONTACT: AppointmentActionId[] = ["call", "message"];

/** Lo que toca según el momento, sin lo que el rol no puede hacer. */
export function appointmentPlaybook(appointment: Appointment, now: Date | undefined, options: PlaybookOptions): AppointmentPlaybook {
  const { stage, primary, secondary, more } = stagePlaybook(appointment, now, options);
  const allowed = (actions: AppointmentActionId[]) => actions.filter((action) => isAllowed(action, options.access));
  return { stage, primary: allowed(primary), secondary: allowed(secondary), more: allowed(more) };
}

function stagePlaybook(appointment: Appointment, now: Date | undefined, options: PlaybookOptions): AppointmentPlaybook {
  const stage = appointmentStage(appointment, now);
  const contact = options.hasPhone ? CONTACT : [];
  switch (stage) {
    // Ya pasó su hora: primero saber si viene.
    case "late":
      return { stage, primary: [...contact, "checkIn"], secondary: ["noShow", "edit"], more: ["cancel"] };
    case "upcoming":
      return { stage, primary: ["checkIn"], secondary: ["edit", ...contact.slice(1)], more: ["noShow", "cancel"] };
    case "waiting":
      return { stage, primary: ["seat"], secondary: [...(appointment.barberReady ? [] : (["ready"] as AppointmentActionId[])), "pay", "edit"], more: ["noShow", "cancel"] };
    case "seated":
      return { stage, primary: ["pay"], secondary: ["edit"], more: ["cancel"] };
    case "toCollect":
      return { stage, primary: ["pay"], secondary: ["edit"], more: [] };
    case "paid":
      return { stage, primary: ["rebook"], secondary: contact.slice(1), more: [] };
    case "noShow":
    case "cancelled":
    case "missed":
      return { stage, primary: ["rebook"], secondary: contact, more: [] };
  }
}

/**
 * El estado al que vuelve la cita si se deshace el último paso: de «Llegó» a
 * pendiente, de «En silla» a «Llegó», y una cancelada o que no asistió se
 * reactiva. Cobrada no se deshace aquí (eso es una devolución), y «perdida»
 * la pone el servidor: aquí solo se enseña.
 */
export function previousStatus(status: AppointmentStatus): AppointmentStatus | null {
  if (status === "arrived" || status === "cancelled" || status === "no_show") return "scheduled";
  if (status === "seated") return "arrived";
  return null;
}
