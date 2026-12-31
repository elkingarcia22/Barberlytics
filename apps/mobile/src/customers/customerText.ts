import { denominationsOf } from "@/features/transactions/denominations";
import { format, isThisYear } from "date-fns";

import { CONDITION_HINT_KEYS, CONDITION_KEYS, CONDITIONS, RESTRICTION_KEYS, rhythmLabel, STAGE_HINT_KEYS, STAGE_KEYS, STAGES } from "@/features/customers2/bookModel";
import type { NoteKind } from "@/features/calendar/types";
import type { BookConditionKind, BookRow, BookStage, BookVisit } from "@/features/customers2/types";
import { t } from "~/i18n";
import { DATE_FNS, DATE_LOCALE, DATE_PATTERNS } from "~/vaho/date/dateText";
import type { StatusStyle, TimelineTone } from "~/vaho/data-display";

/** Cómo se dice y cómo se pinta un cliente en la app: los mismos nombres y tonos que en la web. */

/** «12 nov», y con el año si no es este. */
export function shortDay(iso: string): string {
  const day = new Date(iso);
  return format(day, isThisYear(day) ? DATE_PATTERNS.day : DATE_PATTERNS.dayYear, DATE_FNS);
}

/** «jue 24 dic, 10:30 a. m.» */
export const dayAndTime = (iso: string): string => format(new Date(iso), DATE_PATTERNS.weekdayTime, DATE_FNS);

export const visitsText = (count: number): string => `${count} ${count === 1 ? "visita" : "visitas"}`;

/** La línea de la fila: primero la próxima cita o la última visita, que es lo que no se puede cortar. */
export function rowText({ state }: BookRow): string {
  const next = state.nextAppointment ? `Cita el ${shortDay(state.nextAppointment.start)}` : null;
  if (!state.lastVisitAt) return [next, "Aún no viene"].filter(Boolean).join(" · ");
  return `${next ?? `Última el ${shortDay(state.lastVisitAt)}`} · ${visitsText(state.completedVisits)}`;
}

export function rhythmText(days: number | null): string {
  if (days === null) return t("book.rhythm.none");
  const { key, count } = rhythmLabel(days);
  return t(key, { count });
}

/** «69,8» en español, «69.8» en inglés. */
export const numberText = (value: number): string => new Intl.NumberFormat(DATE_LOCALE, { maximumFractionDigits: 1 }).format(value);

export function moneyText(value: number, currency = "USD"): string {
  return new Intl.NumberFormat(DATE_LOCALE, { style: "currency", currency, maximumFractionDigits: value % 1 === 0 ? 0 : 2 }).format(value);
}

/** El símbolo y los decimales de un campo de dinero. En pesos colombianos no hay centavos que contar; en dólares, sí. */
export function moneyFieldOf(currency = "USD") {
  const smallest = denominationsOf(currency)?.at(-1)?.value ?? 0;
  return { prefix: moneyText(0, currency).replace(/[\d.,\s]/g, ""), precision: smallest >= 1 ? 0 : 2 };
}

const CONDITION_LOOK: Readonly<Record<BookConditionKind, Pick<StatusStyle, "variant" | "icon">>> = {
  learning: { variant: "neutral", icon: "search" },
  onRhythm: { variant: "positive", icon: "success" },
  due: { variant: "info", icon: "calendar" },
  late: { variant: "warning", icon: "clock" },
  slipping: { variant: "warning", icon: "trendDown" },
  lost: { variant: "negative", icon: "close" },
};
const STAGE_LOOK: Readonly<Record<BookStage, Pick<StatusStyle, "variant" | "icon">>> = {
  none: { variant: "outline", icon: "userAdd" },
  new: { variant: "neutral", icon: "star" },
  retained: { variant: "info", icon: "refresh" },
  repeat: { variant: "positive", icon: "loyalClients" },
  vip: { variant: "default" },
};

export const CONDITION_VOCABULARY = Object.fromEntries(
  CONDITIONS.map((kind) => [kind, { ...CONDITION_LOOK[kind], label: t(CONDITION_KEYS[kind]), hint: t(CONDITION_HINT_KEYS[kind]) }]),
) as Readonly<Record<BookConditionKind, StatusStyle>>;
export const STAGE_VOCABULARY = Object.fromEntries(
  STAGES.map((stage) => [stage, { ...STAGE_LOOK[stage], label: t(STAGE_KEYS[stage]), hint: t(STAGE_HINT_KEYS[stage]) }]),
) as Readonly<Record<BookStage, StatusStyle>>;
/** «Bloqueado» no es una condición del motor: lo decide la barbería, y en la fila manda sobre ella. */
export const BLOCKED_LABEL = t(RESTRICTION_KEYS.blocked);

export const VISIT_STATUS: Readonly<Record<BookVisit["status"], { label: string; tone: TimelineTone }>> = {
  completed: { label: "Asistió", tone: "positive" },
  booked: { label: "Reservada", tone: "primary" },
  cancelled: { label: "Canceló", tone: "default" },
  noShow: { label: "No vino", tone: "negative" },
};

/** Una nota, en singular: en la web estos nombres van con el calendario, que la app aún no trae. */
export const NOTE_KIND_LABEL: Readonly<Record<NoteKind, string>> = { note: "Nota", medication: "Medicamento", allergy: "Alergia" };
