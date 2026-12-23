import type { AppMessageKey } from "@/app/i18n/types";
import type { AppointmentActionId } from "./appointmentPlaybook";

/** Cómo se dice cada acción de una cita. El icono va aparte (`appointmentActions`): la app móvil pinta los suyos. */
export const ACTION_LABEL: Record<AppointmentActionId, AppMessageKey> = {
  call: "calendar.detail.call",
  message: "calendar.detail.message",
  checkIn: "calendar.step.checkIn",
  seat: "calendar.step.seat",
  pay: "calendar.step.pay",
  ready: "calendar.step.ready",
  rebook: "calendar.detail.rebook",
  edit: "action.edit",
  noShow: "calendar.step.noShow",
  cancel: "calendar.step.cancel",
};
