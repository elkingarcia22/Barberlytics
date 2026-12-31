import { useAppT } from "@/app/i18n";
import type { TaskCardProps } from "@/components/blocks";
import { ThemaIcon } from "@/icons";
import { durationLabel } from "../calendarModel";
import { missingOf } from "./createGroup";
import { useWhenLabel } from "./createModel";
import type { CreateDraft } from "./useCreateDraft";

const MISSING_KEYS = {
  client: "calendar.createV.missing.client",
  services: "calendar.createV.missing.services",
  barber: "calendar.createV.missing.barber",
  start: "calendar.createV.missing.start",
  repeatUntil: "calendar.createV.missing.repeatUntil",
} as const;

/** El cierre de la tarea: el total y la duración, y «Agendar · Hoy · 3:00 p. m. con Andrés» o lo primero que falta. */
export function useCreateClosing(draft: CreateDraft, canCharge = false): Pick<TaskCardProps, "summary" | "action" | "secondary"> {
  const t = useAppT();
  const when = useWhenLabel();
  const first = draft.missing[0];
  const { series, seriesChecking } = draft;
  const people = draft.others.length + 1;
  // Otra persona del grupo quedó a medias: hay que abrirla y completarla.
  const unfinished = draft.others.some((person) => missingOf(person).length > 0);
  const blocked = Boolean(first) || unfinished || seriesChecking || Boolean(series?.noHours);
  const label = () => {
    if (first) return t(MISSING_KEYS[first]);
    if (seriesChecking) return t("calendar.createV.series.checking");
    if (unfinished) return t("calendar.createV.group.unfinished");
    if (people > 1) return t("calendar.createV.group.submit", { count: people });
    if (series && !series.noHours) return t("calendar.createV.series.submit", { count: series.creates });
    return t("calendar.createV.submitAt", { when: when(draft.start!, draft.now, draft.ctx.intl), name: draft.barber?.name.split(" ")[0] ?? "" });
  };
  return {
    summary: people > 1 ? { label: t("calendar.createV.group.total", { count: people }), value: draft.ctx.formatMoney(draft.groupPrice) } : draft.services.length > 0 ? { label: t("calendar.createV.totalLine", { count: draft.services.length, duration: durationLabel(draft.durationMin) }), value: draft.ctx.formatMoney(draft.price) } : null,
    action: {
      label: label(),
      icon: first ? undefined : <ThemaIcon name="calendarAdd" />,
      onClick: () => draft.submit(),
      disabled: blocked,
      pending: draft.pending,
      testId: "create-appointment-submit",
    },
    // Quien ya está aquí y va a pagar: se agenda y se abre su cobro.
    secondary: canCharge && !blocked ? { label: t("calendar.createV.submitAndCharge"), icon: <ThemaIcon name="cashRegister" />, onClick: () => draft.submit({ charge: true }), disabled: draft.pending, testId: "create-appointment-charge" } : null,
  };
}
