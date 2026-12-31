import { clientRowsOf, type ClientSatisfaction } from "@/features/customers2/satisfaction/clientSatisfaction";
import { DEFAULT_PERIOD, inPeriod, summaryOf, type SatisfactionSummary } from "@/features/customers2/satisfaction/satisfactionModel";
import type { SatisfactionResponse } from "@/features/customers2/satisfaction/satisfactionTypes";
import { inWindow, monthsOfWindow, previousWindowOf, scopeResponses, windowOf, type SummaryFilters } from "./summaryFilters";
import { opinionMonthsIn, opinionMonthsOf, type OpinionMonth } from "./summaryModel";

/** Lo que guarda la encuesta: un periodo sin inicio empieza ahí. */
const SURVEY_KEPT_DAYS = 180;
const DAY_MS = 86_400_000;

export interface OpinionView {
  months: OpinionMonth[];
  /** El plazo del pulso y el de antes, para su comparación. */
  current: SatisfactionSummary;
  previous: SatisfactionSummary;
  /** Las respuestas de los meses que se ven: lo de debajo del pulso cuadra con la gráfica. */
  shown: SatisfactionResponse[];
  /** Los clientes que calificaron: sin periodo, con todo lo guardado, como en Satisfacción. */
  clients: ClientSatisfaction[];
}

/**
 * La encuesta según los filtros. Sin periodo, los seis meses de la gráfica y el pulso de 90 días frente a los 90 de
 * antes; con periodo, sus meses y el pulso del periodo frente al de igual largo justo antes. La usan la web y la app.
 */
export function opinionViewOf(items: readonly SatisfactionResponse[], filters: SummaryFilters, now: Date): OpinionView {
  const scoped = scopeResponses(items, filters);
  const chosen = windowOf(filters, now, new Date(now.getTime() - SURVEY_KEPT_DAYS * DAY_MS));
  if (!chosen) {
    const months = opinionMonthsOf(scoped, now);
    return { months, current: summaryOf(inPeriod(scoped, DEFAULT_PERIOD, now), 0), previous: summaryOf(inPeriod(scoped, DEFAULT_PERIOD, now, 1), 0), shown: months.flatMap((row) => row.items), clients: clientRowsOf(scoped, now) };
  }
  const shown = inWindow(scoped, chosen);
  return { months: opinionMonthsIn(shown, monthsOfWindow(chosen)), current: summaryOf(shown, 0), previous: summaryOf(inWindow(scoped, previousWindowOf(chosen)), 0), shown, clients: clientRowsOf(shown, now) };
}

/** Los barberos que tienen respuestas en la sede, por nombre. */
export function barbersOf(items: readonly SatisfactionResponse[]): { id: string; name: string }[] {
  const byId = new Map<string, string>();
  for (const item of items) if (item.barberId) byId.set(item.barberId, item.barberName);
  return [...byId].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
}

/** Los servicios que alguien calificó en la sede, por nombre. */
export const servicesOf = (items: readonly SatisfactionResponse[]): string[] => [...new Set(items.map((item) => item.service).filter(Boolean))].sort((a, b) => a.localeCompare(b));
