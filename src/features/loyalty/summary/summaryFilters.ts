import { SATISFACTION_PARAM, SENTIMENTS, sentimentOf, type Sentiment } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import type { TouchSummaryFilters } from "@/features/customers2/touches";
import { monthKeyOf } from "./summaryModel";

/** Los filtros del Resumen en la URL, con los mismos nombres que en Satisfacción: así el enlace los conserva. */
export const SUMMARY_PARAM = { from: "desde", to: "hasta", barber: "barbero", service: "servicio", sentiment: SATISFACTION_PARAM.sentiment } as const;

export interface SummaryFilters {
  /** `AAAA-MM-DD`; sin los dos, lo de siempre (seis meses de encuesta, un año de lo que trajimos). */
  from: string | null;
  to: string | null;
  barberId: string | null;
  services: readonly string[];
  /** Solo las respuestas cuyo comentario suena así. Acota lo que opinan, no las visitas que trajimos. */
  sentiment: Sentiment | null;
}

export const NO_SUMMARY_FILTERS: SummaryFilters = { from: null, to: null, barberId: null, services: [], sentiment: null };

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

/** `AAAA-MM-DD` de una fecha, en la hora de quien mira. */
export const dayKeyOf = (date: Date): string => `${monthKeyOf(date)}-${String(date.getDate()).padStart(2, "0")}`;

/** El día `AAAA-MM-DD` como su principio o, con `end`, su último instante. */
export function dayDate(key: string, end = false): Date {
  const [year, month, day] = key.split("-").map(Number);
  return end ? new Date(year, month - 1, day, 23, 59, 59, 999) : new Date(year, month - 1, day);
}

export function parseSummaryFilters(params: URLSearchParams): SummaryFilters {
  const from = params.get(SUMMARY_PARAM.from);
  const to = params.get(SUMMARY_PARAM.to);
  const validFrom = from && DAY_KEY.test(from) ? from : null;
  const validTo = to && DAY_KEY.test(to) ? to : null;
  // Un periodo al revés no filtra nada: se ignora entero.
  const range = validFrom && validTo && validFrom > validTo ? { from: null, to: null } : { from: validFrom, to: validTo };
  const sentiment = params.get(SUMMARY_PARAM.sentiment);
  return { ...range, sentiment: SENTIMENTS.find((id) => id === sentiment) ?? null, barberId: params.get(SUMMARY_PARAM.barber) || null, services: params.getAll(SUMMARY_PARAM.service).filter(Boolean) };
}

/** Los filtros escritos sobre la URL actual, sin tocar lo demás que haya en ella. */
export function writeSummaryFilters(previous: URLSearchParams, filters: SummaryFilters): URLSearchParams {
  const next = new URLSearchParams(previous);
  for (const key of Object.values(SUMMARY_PARAM)) next.delete(key);
  if (filters.from) next.set(SUMMARY_PARAM.from, filters.from);
  if (filters.to) next.set(SUMMARY_PARAM.to, filters.to);
  if (filters.barberId) next.set(SUMMARY_PARAM.barber, filters.barberId);
  if (filters.sentiment) next.set(SUMMARY_PARAM.sentiment, filters.sentiment);
  for (const service of filters.services) next.append(SUMMARY_PARAM.service, service);
  return next;
}

export const hasRange = (filters: SummaryFilters): boolean => filters.from !== null || filters.to !== null;
export const hasSummaryFilters = (filters: SummaryFilters): boolean => hasRange(filters) || filters.barberId !== null || filters.services.length > 0 || filters.sentiment !== null;

/** Lo que se le pide al servidor de lo que trajo cada cosa: los mismos filtros. */
export const touchFiltersOf = (filters: SummaryFilters): TouchSummaryFilters => ({ from: filters.from, to: filters.to, barberId: filters.barberId, services: filters.services });

/** Las respuestas de ese barbero, esos servicios y ese sentimiento (el periodo se aplica aparte, porque también define los meses). */
export const scopeResponses = (items: readonly SatisfactionResponse[], filters: SummaryFilters): SatisfactionResponse[] =>
  items.filter((item) => (filters.barberId === null || item.barberId === filters.barberId) && (filters.services.length === 0 || filters.services.includes(item.service)) && (filters.sentiment === null || sentimentOf(item) === filters.sentiment));

export interface SummaryWindow {
  from: Date;
  to: Date;
}

/**
 * El periodo elegido como fechas: sin inicio, desde el primer día guardado que se quiera mirar (`fallbackFrom`); sin
 * final, hasta ahora. `null` sin periodo.
 */
export function windowOf(filters: SummaryFilters, now: Date, fallbackFrom: Date): SummaryWindow | null {
  if (!hasRange(filters)) return null;
  const to = filters.to ? dayDate(filters.to, true) : now;
  const from = filters.from ? dayDate(filters.from) : fallbackFrom;
  return { from, to: to > now ? now : to };
}

/** El periodo del mismo largo justo antes: contra él se comparan las cifras del pulso. */
export function previousWindowOf(window: SummaryWindow): SummaryWindow {
  const length = window.to.getTime() - window.from.getTime();
  return { from: new Date(window.from.getTime() - length - 1), to: new Date(window.from.getTime() - 1) };
}

export const inWindow = (items: readonly SatisfactionResponse[], window: SummaryWindow): SatisfactionResponse[] =>
  items.filter((item) => {
    const at = new Date(item.answeredAt).getTime();
    return at >= window.from.getTime() && at <= window.to.getTime();
  });

/** Los meses que toca el periodo, del más viejo al último. */
export function monthsOfWindow(window: SummaryWindow): string[] {
  const months: string[] = [];
  const cursor = new Date(window.from.getFullYear(), window.from.getMonth(), 1);
  while (cursor <= window.to) {
    months.push(monthKeyOf(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}
