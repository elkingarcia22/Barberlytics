import { confirmationOf } from "@/features/calendar/appointmentPanel/confirmation";
import { appointmentPlaybook, previousStatus } from "@/features/calendar/appointmentPlaybook";
import { findClient, type ModelContext } from "@/features/calendar/calendarModel";
import { STATUS_KEYS, type Appointment } from "@/features/calendar/types";
import { t } from "~/i18n";
import { useOnline } from "~/vaho/device/network";
import type { FooterAction } from "~/vaho/blocks";

import { billOf } from "./BillLines";
import { actionLabel, useAppointmentRunner } from "./useAppointmentRunner";

const DANGER = new Set(["noShow", "cancel"]);

/** El pie de la cita: lo que toca ahora, a la vista; lo demás, en el «⋯». */
export function useAppointmentFooter(appointment: Appointment | undefined, ctx: ModelContext | null): { actions: readonly FooterAction[]; busy: boolean } {
  const { run, change, busy } = useAppointmentRunner(ctx);
  const isOffline = useOnline() === false;
  if (!appointment || !ctx) return { actions: [], busy };

  const client = findClient(ctx.catalog, appointment.clientId);
  const playbook = appointmentPlaybook(appointment, ctx.now, { hasPhone: Boolean(ctx.access?.canContact && client?.phone) });
  const main = playbook.primary[playbook.primary.length - 1];
  const rest = [...playbook.primary.slice(0, -1), ...playbook.secondary, ...playbook.more];
  const price = ctx.formatMoney(billOf(appointment, ctx).due);

  const back = previousStatus(appointment.status);
  const { kind, arrived } = confirmationOf(appointment);
  const canConfirm = appointment.status === "scheduled" && !arrived;
  const isConfirmed = kind === "confirmed";

  const actions: FooterAction[] = [
    ...[main, ...rest].map((id): FooterAction => ({
      id,
      // El valor va en el botón principal; al lado de otro, a 320 px lo dejaba sin sitio.
      label: id === "pay" && id === main ? t("calendar.detail.payAmount", { price }) : actionLabel(id),
      tone: DANGER.has(id) ? "danger" : undefined,
      menuOnly: DANGER.has(id),
      // Llamar no necesita internet; cambiar la agenda, sí: puede haber cambiado en otro teléfono.
      disabled: isOffline && id !== "call" && id !== "message",
      onSelect: () => void run(appointment, id),
    })),
    ...(canConfirm
      ? [
          {
            id: "confirm",
            label: isConfirmed ? "Quitar la confirmación" : "Marcar que confirmó",
            menuOnly: true,
            disabled: isOffline,
            onSelect: () => void change(appointment, { confirmation: isConfirmed ? "pending" : "confirmed" }),
          },
        ]
      : []),
    ...(back
      ? [
          {
            id: "undo",
            label: t("calendar.panel.undo", { status: t(STATUS_KEYS[back]) }),
            menuOnly: true,
            disabled: isOffline,
            onSelect: () => void change(appointment, { status: back }, { title: t("calendar.statusChanged") }),
          },
        ]
      : []),
  ];
  return { actions, busy };
}
