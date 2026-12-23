import { addDays, format, max } from "date-fns";
import * as React from "react";

import { ACTION_LABEL } from "@/features/calendar/appointmentLabels";
import type { AppointmentActionId } from "@/features/calendar/appointmentPlaybook";
import { previousStatus } from "@/features/calendar/appointmentPlaybook";
import { appointmentStart, findClient, type ModelContext } from "@/features/calendar/calendarModel";
import { STATUS_KEYS, type Appointment, type AppointmentPatch, type AppointmentStatus } from "@/features/calendar/types";
import { callCustomer, textCustomer } from "~/customers/contactCustomer";
import { dayKey, useUpdateAppointment } from "~/data/calendar";
import { t } from "~/i18n";
import { toastError } from "~/vaho/feedback";
import { confirm } from "~/vaho/overlays";

import { agendaNotice } from "./agendaNotice";
import { editAppointment, newAppointment, payAppointment } from "./agendaRoutes";

/** Cada cuánto se propone la próxima visita a quien aún no tiene ritmo. */
const DEFAULT_REBOOK_DAYS = 21;

const STATUS_OF: Partial<Record<AppointmentActionId, AppointmentStatus>> = { checkIn: "arrived", seat: "seated", noShow: "no_show", cancel: "cancelled" };

/** «Editar» está en los textos generales de la web, que la app no trae. Y en una hoja, «Cancelar» a secas es cerrarla. */
export const actionLabel = (id: AppointmentActionId): string => {
  if (id === "edit") return "Editar";
  return id === "cancel" ? t("calendar.cancel.confirm") : t(ACTION_LABEL[id]);
};

/** Hace lo que se elige con una cita, desde su ficha o desde la agenda: pregunta si hace falta, guarda y ofrece deshacer. */
export function useAppointmentRunner(ctx: ModelContext | null): {
  run: (appointment: Appointment, action: AppointmentActionId) => Promise<void>;
  change: (appointment: Appointment, patch: AppointmentPatch, done?: { title: string; description?: string; undo?: AppointmentPatch }) => Promise<boolean>;
  busy: boolean;
} {
  const update = useUpdateAppointment();
  const [isAsking, setAsking] = React.useState(false);

  const change = async (appointment: Appointment, patch: AppointmentPatch, done?: { title: string; description?: string; undo?: AppointmentPatch }): Promise<boolean> => {
    try {
      await update.mutateAsync({ id: appointment.id, patch });
    } catch (error) {
      toastError(error);
      return false;
    }
    const undo = done?.undo;
    agendaNotice(done?.title ?? t("calendar.detail.updated"), {
      description: done?.description,
      action: undo
        ? {
            label: t("calendar.undo"),
            onClick: () => {
              update.mutateAsync({ id: appointment.id, patch: undo }).then(() => agendaNotice(t("calendar.undone")), toastError);
            },
          }
        : undefined,
    });
    return true;
  };

  const setStatus = async (appointment: Appointment, status: AppointmentStatus, name: string) => {
    if (status === "cancelled" || status === "no_show") {
      const key = status === "cancelled" ? "cancel" : "noShow";
      setAsking(true);
      const accepted = await confirm({ title: t(`calendar.${key}.title`, { name }), message: t(`calendar.${key}.hint`), confirmLabel: t(`calendar.${key}.confirm`), cancelLabel: t("calendar.cancel.keep"), destructive: true });
      setAsking(false);
      if (!accepted) return;
    }
    const back = previousStatus(status);
    await change(appointment, { status }, {
      title: t("calendar.statusChanged"),
      description: t("calendar.statusChangedHint", { client: name, status: t(STATUS_KEYS[status]) }),
      // Solo si volver es volver al estado de antes; si no, «Deshacer» la dejaría en otro.
      undo: back === appointment.status ? { status: back } : undefined,
    });
  };

  const run = async (appointment: Appointment, action: AppointmentActionId) => {
    if (!ctx) return;
    const client = findClient(ctx.catalog, appointment.clientId);
    const name = client?.name ?? t("calendar.clientType.walkin");
    const date = appointment.start.slice(0, 10);
    const status = STATUS_OF[action];
    if (status) return setStatus(appointment, status, name);
    switch (action) {
      case "call":
        return callCustomer(client?.phone ?? "");
      case "message":
        return textCustomer(client?.phone ?? "");
      case "ready":
        await change(appointment, { barberReady: true }, { title: t("calendar.statusChanged"), undo: { barberReady: false } });
        return;
      case "pay":
        return payAppointment(appointment.id, date);
      case "edit":
        return editAppointment(appointment.id, date);
      case "rebook": {
        const next = addDays(appointmentStart(appointment), client?.visitEveryDays ?? DEFAULT_REBOOK_DAYS);
        const isWalkIn = !client || client.type === "walkin";
        return newAppointment({
          date: dayKey(max([next, new Date()])),
          time: format(next, "HH:mm"),
          barberId: appointment.barberId,
          clientId: isWalkIn ? undefined : client.id,
          serviceIds: appointment.serviceIds,
        });
      }
      default:
        return undefined;
    }
  };

  return { run, change, busy: update.isPending || isAsking };
}
