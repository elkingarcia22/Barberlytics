import { addDays, format, max } from "date-fns";
import * as React from "react";

import { ACTION_LABEL } from "@/features/calendar/appointmentLabels";
import type { AppointmentActionId } from "@/features/calendar/appointmentPlaybook";
import { previousStatus } from "@/features/calendar/appointmentPlaybook";
import { pendingPrepaid, prepaidRefundTo } from "@/features/calendar/checkoutMath";
import { appointmentStart, findClient, type ModelContext } from "@/features/calendar/calendarModel";
import type { LinkChange } from "@/features/calendar/linkModel";
import { STATUS_KEYS, type Appointment, type AppointmentPatch, type AppointmentStatus, type PrepaidDecision } from "@/features/calendar/types";
import { callCustomer, textCustomer } from "~/customers/contactCustomer";
import { dayKey, useUpdateAppointment } from "~/data/calendar";
import { t } from "~/i18n";
import { toastError } from "~/vaho/feedback";
import { confirm, useActionSheet } from "~/vaho/overlays";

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
  /** Cambia el enlace de varias citas a la vez: o quedan todas o ninguna. */
  relink: (changes: readonly LinkChange[], done: { title: string; description: string }) => Promise<void>;
  busy: boolean;
} {
  const update = useUpdateAppointment();
  const { show } = useActionSheet();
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

  const setLinks = async (changes: readonly LinkChange[]) => {
    const results = await Promise.allSettled(changes.map(({ item, linkId }) => update.mutateAsync({ id: item.id, patch: { linkId } })));
    const failed = results.find((result) => result.status === "rejected");
    if (!failed) return;
    // Un grupo a medias confunde más que ninguno: las que sí cambiaron vuelven a como estaban.
    await Promise.allSettled(changes.filter((_, index) => results[index].status === "fulfilled").map(({ item }) => update.mutateAsync({ id: item.id, patch: { linkId: item.linkId ?? null } })));
    throw failed.reason;
  };

  const relink = async (changes: readonly LinkChange[], { title, description }: { title: string; description: string }) => {
    if (changes.length === 0) return;
    const back = changes.map(({ item, linkId }) => ({ item: { ...item, linkId }, linkId: item.linkId ?? null }));
    try {
      await setLinks(changes);
    } catch (error) {
      toastError(error);
      return;
    }
    agendaNotice(title, { description, action: { label: t("calendar.undo"), onClick: () => void setLinks(back).then(() => agendaNotice(t("calendar.undone")), toastError) } });
  };

  /** Cancelar con un pago por adelantado: tres salidas, así que va en una hoja de acciones y no en la alerta. */
  const askPrepaid = (appointment: Appointment, name: string, amount: string) => {
    const cancelWith = (prepaid: PrepaidDecision) =>
      change(appointment, { status: "cancelled", prepaid }, { title: t("calendar.statusChanged"), description: t(prepaid === "refund" ? "calendar.prepaid.refunded" : "calendar.prepaid.kept", { amount }) });
    show({
      title: t("calendar.cancel.title", { name }),
      message: t(prepaidRefundTo(appointment.online?.method) === "credit" ? "calendar.prepaid.hintCredit" : "calendar.prepaid.hintCard", { amount }),
      options: [
        { label: t("calendar.prepaid.cancelRefund"), destructive: true, onPress: () => void cancelWith("refund") },
        { label: t("calendar.prepaid.cancelKeep"), destructive: true, onPress: () => void cancelWith("keep") },
      ],
      cancelLabel: t("calendar.cancel.keep"),
    });
  };

  const setStatus = async (appointment: Appointment, status: AppointmentStatus, name: string) => {
    const prepaid = status === "cancelled" ? pendingPrepaid(appointment) : 0;
    const amount = ctx?.formatMoney(prepaid) ?? "";
    if (prepaid > 0 && (ctx?.access?.canDecidePrepaid ?? true)) return askPrepaid(appointment, name, amount);
    if (status === "cancelled" || status === "no_show") {
      const key = status === "cancelled" ? "cancel" : "noShow";
      setAsking(true);
      const accepted = await confirm({ title: t(`calendar.${key}.title`, { name }), message: prepaid > 0 ? t("calendar.prepaid.hintBarber", { amount }) : t(`calendar.${key}.hint`), confirmLabel: t(`calendar.${key}.confirm`), cancelLabel: t("calendar.cancel.keep"), destructive: true });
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

  return { run, change, relink, busy: update.isPending || isAsking };
}
