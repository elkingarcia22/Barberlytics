import { api } from "@/lib/api";
import type { FollowUpScope } from "@/features/customers/engine";
import { NO_TOUCH_FILTERS, clientTouchesSchema, momentsImpactSchema, touchSummaryParams, touchSummarySchema, type ClientTouches, type MomentImpact, type TouchSummary, type TouchSummaryFilters } from "./touches";
import { batchResultSchema, clientFollowUpSchema, followUpResultsSchema, followUpRulesSchema, followUpsResponseSchema, type BatchResult, type CallOutcome, type ClientFollowUp, type FollowUpResults, type FollowUpRulesInput, type FollowUpsResponse } from "./followUpTypes";
import { retentionReportSchema, type RetentionReport } from "./retentionTypes";

import { bookDetailSchema, bookResponseSchema, momentReasonSchema, type BookDetail, type BookResponse } from "./types";
import { z } from "zod";

export interface RetentionScope {
  branch: string | null;
  months: number;
  /** Un rango a mano, `AAAA-MM-DD`: manda sobre `months`. */
  from: string | null;
  to: string | null;
  /** Los filtros de Métricas, ya con el nombre que espera el servidor (`barbero`, `primerBarbero`, `origen`…). */
  filters?: Readonly<Record<string, string>>;
}

const rulesResponseSchema = z.object({ rules: followUpRulesSchema });
export const openMomentsSchema = z.object({ items: z.array(z.object({ clientId: z.string(), reason: momentReasonSchema })) });
export type OpenMoments = z.infer<typeof openMomentsSchema>;

export const upcomingSchema = z.object({ items: z.array(z.object({ clientId: z.string(), appointments: z.array(z.object({ start: z.string(), barberId: z.string().nullable() })) })) });
export type UpcomingAppointments = z.infer<typeof upcomingSchema>;

/** Contrato de «Clientes 2»; ver docs/API_CONTRACT.md. */
export const bookApi = {
  list: (signal?: AbortSignal) => api.get<BookResponse>("/customers-v2", { schema: bookResponseSchema, signal }),
  openMoments: (signal?: AbortSignal) => api.get<OpenMoments>("/customers-v2/open-moments", { schema: openMomentsSchema, signal }),
  /** Las citas por venir de cada cliente (solo quienes tienen alguna). */
  upcoming: (signal?: AbortSignal) => api.get<UpcomingAppointments>("/customers-v2/upcoming", { schema: upcomingSchema, signal }),
  get: (id: string, signal?: AbortSignal) => api.get<BookDetail>(`/customers-v2/${id}`, { schema: bookDetailSchema, signal }),

  followUps: (branchId: string, scope: FollowUpScope, signal?: AbortSignal) => api.get<FollowUpsResponse>(`/customers-v2/follow-ups?branchId=${encodeURIComponent(branchId)}&scope=${scope}`, { schema: followUpsResponseSchema, signal }),
  /** Escribir a uno o a varios, con el texto que se leyó en la vista previa. */
  approve: (items: readonly { clientId: string; body: string }[]) => api.post<BatchResult>("/customers-v2/follow-ups/batch", { items }, { schema: batchResultSchema, idempotent: true }),
  pause: (clientId: string, pausedUntil: string | null) => api.patch<unknown>(`/customers-v2/follow-ups/${clientId}`, { pausedUntil }),
  /** Descartar (o reabrir): deja de seguirlo hasta que alguien lo reabra. */
  discard: (clientId: string, discarded: boolean) => api.patch<unknown>(`/customers-v2/follow-ups/${clientId}`, { discarded }),
  /** Cómo fue la llamada (`call`) o qué respondió al mensaje (`whatsapp`). */
  logContact: (clientId: string, outcome: CallOutcome, channel: "call" | "whatsapp", note?: string) => api.post<unknown>(`/customers-v2/follow-ups/${clientId}/contact`, { outcome, channel, ...(note ? { note } : {}) }, { idempotent: true }),
  rules: (signal?: AbortSignal) => api.get<{ rules: FollowUpRulesInput }>("/customers-v2/follow-ups/rules", { schema: rulesResponseSchema, signal }),
  saveRules: (rules: FollowUpRulesInput) => api.put<{ rules: FollowUpRulesInput }>("/customers-v2/follow-ups/rules", rules, { schema: rulesResponseSchema }),
  /** `branch` limita a una sede; `months` dice cuántos meses de cohortes y de tendencia (6 o 12). */
  retention: (scope: RetentionScope, signal?: AbortSignal) => {
    const params = new URLSearchParams({ meses: String(scope.months) });
    if (scope.branch) params.set("sede", scope.branch);
    if (scope.from && scope.to) {
      params.set("desde", scope.from);
      params.set("hasta", scope.to);
    }
    for (const [key, value] of Object.entries(scope.filters ?? {})) params.set(key, value);
    return api.get<RetentionReport>(`/customers-v2/retention?${params.toString()}`, { schema: retentionReportSchema, signal });
  },
  results: (scope: FollowUpScope, signal?: AbortSignal) => api.get<FollowUpResults>(`/customers-v2/follow-ups/results?scope=${scope}`, { schema: followUpResultsSchema, signal }),
  clientFollowUp: (clientId: string, signal?: AbortSignal) => api.get<ClientFollowUp>(`/customers-v2/${clientId}/follow-up`, { schema: clientFollowUpSchema, signal }),
  /** Lo que se le hizo: seguimientos, momentos y campañas, para decir qué trajo cada visita. */
  touches: (clientId: string, signal?: AbortSignal) => api.get<ClientTouches>(`/customers-v2/${clientId}/touches`, { schema: clientTouchesSchema, signal }),
  /** Lo que dejó cada momento, contra los apartados. */
  moments: (filters: TouchSummaryFilters = NO_TOUCH_FILTERS, signal?: AbortSignal) => {
    const query = touchSummaryParams(filters);
    return api.get<{ items: MomentImpact[] }>(`/customers-v2/follow-ups/moments${query ? `?${query}` : ""}`, { schema: momentsImpactSchema, signal });
  },
  /** «Todo junto»: cuánto trajo cada cosa en el último año. */
  touchSummary: (filters: TouchSummaryFilters = NO_TOUCH_FILTERS, signal?: AbortSignal) => {
    const query = touchSummaryParams(filters);
    return api.get<TouchSummary>(`/customers-v2/touches/summary${query ? `?${query}` : ""}`, { schema: touchSummarySchema, signal });
  },
};
