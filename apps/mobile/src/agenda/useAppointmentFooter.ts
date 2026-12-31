import { confirmationOf } from "@/features/calendar/appointmentPanel/confirmation";
import { appointmentPlaybook, previousStatus } from "@/features/calendar/appointmentPlaybook";
import { appointmentStart, findBarber, findClient, isActive, linkedOf, servicesOf, type ModelContext } from "@/features/calendar/calendarModel";
import { linkCandidates, linkChanges, unlinkChanges } from "@/features/calendar/linkModel";
import { STATUS_KEYS, type Appointment } from "@/features/calendar/types";
import { t } from "~/i18n";
import { useOnline } from "~/vaho/device/network";
import type { FooterAction } from "~/vaho/blocks";
import { openSelection } from "~/vaho/selection";

import { clock } from "./agendaText";
import { billOf } from "./BillLines";
import { actionLabel, useAppointmentRunner } from "./useAppointmentRunner";

const DANGER = new Set(["noShow", "cancel"]);

/** El pie de la cita: lo que toca ahora, a la vista; lo demás, en el «⋯». */
export function useAppointmentFooter(appointment: Appointment | undefined, ctx: ModelContext | null, dayAppointments: readonly Appointment[]): { actions: readonly FooterAction[]; busy: boolean } {
  const { run, change, relink, busy } = useAppointmentRunner(ctx);
  const isOffline = useOnline() === false;
  if (!appointment || !ctx) return { actions: [], busy };

  const client = findClient(ctx.catalog, appointment.clientId);
  const playbook = appointmentPlaybook(appointment, ctx.now, { hasPhone: Boolean(ctx.access?.canContact && client?.phone), access: ctx.access });
  const canEdit = ctx.access?.canEditAppointments ?? true;
  const main = playbook.primary[playbook.primary.length - 1];
  const rest = [...playbook.primary.slice(0, -1), ...playbook.secondary, ...playbook.more];
  const price = ctx.formatMoney(billOf(appointment, ctx).due);

  const back = canEdit ? previousStatus(appointment.status) : null;
  const { kind, arrived } = confirmationOf(appointment);
  const canConfirm = canEdit && appointment.status === "scheduled" && !arrived;
  const isConfirmed = kind === "confirmed";

  const candidates = linkCandidates(dayAppointments, appointment);
  // Enlazar sirve para atenderlas y cobrarlas juntas: con la cuenta cerrada ya no hay para qué.
  const canLink = canEdit && isActive(appointment) && appointment.status !== "paid" && candidates.length > 0;
  const pickLink = () =>
    openSelection({
      title: t("calendar.link.add"),
      description: t("calendar.link.pickHint"),
      mode: "single",
      value: null,
      searchPlaceholder: t("calendar.link.search"),
      options: candidates.map((item) => ({
        value: item.id,
        label: `${clock(appointmentStart(item))} · ${findClient(ctx.catalog, item.clientId)?.name ?? t("calendar.clientType.walkin")}`,
        detail: [
          findBarber(ctx.catalog, item.barberId)?.name,
          servicesOf(ctx.catalog, item)
            .map(({ name }) => name)
            .join(" + "),
        ]
          .filter(Boolean)
          .join(" · "),
      })),
      onValueChange: (id) => {
        const target = candidates.find((item) => item.id === id);
        if (!target) return;
        const { changes, count } = linkChanges(dayAppointments, appointment, target);
        void relink(changes, { title: t("calendar.link.linked"), description: t("calendar.link.linkedHint", { count }) });
      },
    });

  const actions: FooterAction[] = [
    ...[...(main ? [main] : []), ...rest].map((id): FooterAction => ({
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
    ...(canLink ? [{ id: "link", label: t("calendar.link.add"), menuOnly: true, disabled: isOffline, onSelect: pickLink }] : []),
    ...(canEdit && linkedOf(dayAppointments, appointment).length > 0
      ? [
          {
            id: "unlink",
            label: "Desenlazar esta cita",
            menuOnly: true,
            disabled: isOffline,
            onSelect: () => void relink(unlinkChanges(dayAppointments, appointment), { title: t("calendar.link.unlinked"), description: t("calendar.link.unlinkedHint") }),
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
