import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import type { QueueComplaint } from "../followUpTypes";
import { dropSeverityOf, TREND_KEYS, type DropSeverity } from "./clientLabels";
import { mainComplaintOf } from "./satisfactionModel";
import type { SatisfactionResponse } from "./satisfactionTypes";
import { useClientSatisfaction } from "./useClientSatisfaction";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/**
 * La queja sin resolver de un cliente: la mala más reciente que nadie ha cerrado (sin contactar o contactada). Es la
 * misma regla del servidor para Seguimiento y las campañas: con ella, primero se le llama.
 */
export function complaintOf(items: readonly SatisfactionResponse[]): QueueComplaint | null {
  const item = [...items].sort((a, b) => b.answeredAt.localeCompare(a.answeredAt)).find((response) => response.recovery !== null && response.recovery.status !== "resolved");
  if (!item?.recovery || item.recovery.status === "resolved") return null;
  return { responseId: item.id, rating: item.rating, answeredAt: item.answeredAt, barberName: item.barberName, comment: item.comment, theme: mainComplaintOf(item), status: item.recovery.status };
}

export interface SatisfactionLine {
  pending: boolean;
  /** Nunca calificó (o no hay encuesta): la línea dice «Aún no ha calificado». */
  none: boolean;
  /** «4,2 ★ · Va bien». */
  value: string;
  /** «La última: 5 ★ el 23 nov con Juliana · 1 mala sin atender». */
  detail: string | undefined;
  /** Hay algo que mirar: una mala sin atender o va empeorando. */
  bad: boolean;
  /** Con qué color se dice: una queja abierta es roja; si solo va empeorando, según dónde quedó (`dropSeverityOf`). */
  tone: DropSeverity | null;
  complaint: QueueComplaint | null;
}

/** «Cómo vive sus visitas» en una línea, la misma en «Para atenderlo» de la ficha y en el vistazo desde la lista. */
export function useSatisfactionLine(clientId: string): SatisfactionLine {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { pending, row, items } = useClientSatisfaction(clientId);
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const complaint = complaintOf(items);
  if (row === null) return { pending, none: true, value: t("book.sat.profile.none"), detail: undefined, bad: false, tone: null, complaint };
  const tone: DropSeverity | null = row.open > 0 || complaint !== null ? "negative" : row.trend === "down" ? dropSeverityOf(row.delta, row.weighted) : null;
  const last = t("book.sat.profile.chairLast", { rating: formatNumber(row.last.rating), date: formatDate(new Date(row.last.answeredAt), SHORT), barber: row.last.barberName });
  return {
    pending,
    none: false,
    value: t("book.sat.profile.chairValue", { value: one(row.weighted), trend: t(TREND_KEYS[row.trend]) }),
    // La queja ya contactada no cuenta como «sin atender», pero sigue abierta: se dice cuál, para que el rojo se entienda.
    detail: [last, row.open > 0 ? t("book.sat.profile.open", { count: row.open }) : complaint ? t("book.sat.profile.complaintOpen", { rating: formatNumber(complaint.rating), date: formatDate(new Date(complaint.answeredAt), SHORT) }) : null].filter(Boolean).join(" · "),
    bad: tone !== null,
    tone,
    complaint,
  };
}
