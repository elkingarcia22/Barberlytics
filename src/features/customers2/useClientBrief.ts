import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { daysToBirthday } from "@/features/customers/groupFilter";
import type { CustomerDetail } from "@/features/customers/types";
import { formatAgo } from "@/features/customers/customersUtils";
import type { Facts } from "@/features/narrative/narrative";
import { CONDITION_KEYS, STAGE_KEYS, rhythmLabel } from "./bookModel";
import { NEXT_ACTION_KEYS, nextActionOf } from "./nextAction";
import type { BookDetail } from "./types";

const NEXT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
/** El servidor de la narración corta cada valor a 40 caracteres: mejor cortarlo aquí con criterio. */
const MAX_VALUE = 40;
/** Para meter un texto a mitad de frase: «Aún sin ritmo» → «aún sin ritmo». */
const lowerFirst = (value: string) => value.charAt(0).toLocaleLowerCase() + value.slice(1);
const fit = (value: string) => (value.length > MAX_VALUE ? `${value.slice(0, MAX_VALUE - 1)}…` : value);

export interface BookClientBriefProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
}

/** Los hechos para la narración y la siguiente acción: lo que comparten las dos piezas de la cabecera de la ficha. */
export function useClientBrief({ detail, customer, nameOf, showMoney, formatMoney }: BookClientBriefProps) {
  const t = useAppT();
  const { formatDate, formatNumber, formatRelativeTime } = useLocale();
  const { item, visits } = detail;
  const { state } = item;
  // La fecha de hoy se fija al abrir la ficha: no cambia mientras se mira.
  const [now] = React.useState(() => new Date());
  const birthdayInDays = daysToBirthday(customer?.birthDate ?? null, now);
  const next = nextActionOf({ row: item, visits, birthdayInDays, now });
  const keys = NEXT_ACTION_KEYS[next.id];
  const actionTitle = t(keys.title);

  const { facts, fallback } = React.useMemo(() => {
    const rhythm = state.rhythmDays === null ? t("book.rhythm.none") : t(rhythmLabel(state.rhythmDays).key, { count: rhythmLabel(state.rhythmDays).count });
    const condition = state.condition ? t(CONDITION_KEYS[state.condition.kind]) : t("book.condition.learning");
    const barber = nameOf(state.relationship.barberId);
    const last = state.lastVisitAt ? formatAgo(state.lastVisitAt, formatRelativeTime) : null;
    const misses = state.cancellations + state.noShows;
    const values: Facts = {
      etapa: { label: t("book.brief.fact.stage"), value: t(STAGE_KEYS[state.stage]) },
      visitas: { label: t("book.brief.fact.visits"), value: formatNumber(state.completedVisits) },
      ritmo: { label: t("book.brief.fact.rhythm"), value: fit(rhythm) },
      estado: { label: t("book.brief.fact.condition"), value: fit(condition) },
      relacion: { label: t("book.brief.fact.relationship"), value: fit(state.relationship.kind === "barber" && barber ? t("book.brief.ofBarber", { name: barber }) : t("book.brief.ofShop")) },
      ...(last ? { ultima: { label: t("book.brief.fact.last"), value: fit(last) } } : {}),
      ...(state.nextAppointment ? { proxima: { label: t("book.brief.fact.next"), value: fit(formatDate(new Date(state.nextAppointment.start), NEXT)) } } : {}),
      ...(misses > 0 ? { faltas: { label: t("book.brief.fact.misses"), value: formatNumber(misses) } } : {}),
      ...(showMoney && item.ltv > 0 ? { valor: { label: t("book.brief.fact.ltv"), value: formatMoney(item.ltv) } } : {}),
      accion: { label: t("book.brief.fact.action"), value: fit(actionTitle) },
    };
    const stage = t(STAGE_KEYS[state.stage]);
    const lines = [
      state.completedVisits === 0 ? t("book.brief.line1None", { stage }) : t("book.brief.line1", { stage, visits: formatNumber(state.completedVisits), rhythm: lowerFirst(rhythm) }),
      last ? t("book.brief.line2", { condition, last }) : t("book.brief.line2None"),
      t("book.brief.line3", { action: lowerFirst(actionTitle) }),
    ];
    return { facts: values, fallback: lines.join(" ") };
  }, [t, state, item.ltv, nameOf, showMoney, formatMoney, formatNumber, formatDate, formatRelativeTime, actionTitle]);

  return { facts, fallback, next, actionTitle, hint: t(keys.hint) };
}
