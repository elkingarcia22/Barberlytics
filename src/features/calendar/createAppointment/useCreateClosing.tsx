import { useAppT } from "@/app/i18n";
import type { TaskCardProps } from "@/components/blocks";
import { ThemaIcon } from "@/icons";
import { durationLabel } from "../calendarModel";
import { useWhenLabel } from "./createModel";
import type { CreateDraft } from "./useCreateDraft";

const MISSING_KEYS = {
  client: "calendar.createV.missing.client",
  services: "calendar.createV.missing.services",
  barber: "calendar.createV.missing.barber",
  start: "calendar.createV.missing.start",
} as const;

/** El cierre de la tarea: el total y la duración, y «Agendar · Hoy · 3:00 p. m. con Andrés» o lo primero que falta. */
export function useCreateClosing(draft: CreateDraft): Pick<TaskCardProps, "summary" | "action"> {
  const t = useAppT();
  const when = useWhenLabel();
  const first = draft.missing[0];
  return {
    summary: draft.services.length > 0 ? { label: t("calendar.createV.totalLine", { count: draft.services.length, duration: durationLabel(draft.durationMin) }), value: draft.ctx.formatMoney(draft.price) } : null,
    action: {
      label: first ? t(MISSING_KEYS[first]) : t("calendar.createV.submitAt", { when: when(draft.start!, draft.now, draft.ctx.intl), name: draft.barber?.name.split(" ")[0] ?? "" }),
      icon: first ? undefined : <ThemaIcon name="calendarAdd" />,
      onClick: draft.submit,
      disabled: Boolean(first),
      pending: draft.pending,
      testId: "create-appointment-submit",
    },
  };
}
