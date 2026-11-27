import { api } from "@/lib/api";
import { batchResultSchema, clientFollowUpSchema, followUpRulesSchema, followUpsResponseSchema, type BatchResult, type CallOutcome, type ClientFollowUp, type FollowUpRulesInput, type FollowUpsResponse } from "./followUpTypes";
import { followUpResultsSchema, retentionReportSchema, type FollowUpResults, type RetentionReport } from "./retentionTypes";

export interface RetentionScope {
  branch: string | null;
  months: number;
}
import { bookDetailSchema, bookResponseSchema, type BookDetail, type BookResponse } from "./types";
import { z } from "zod";

const rulesResponseSchema = z.object({ rules: followUpRulesSchema });

/** Contrato de «Clientes 2»; ver docs/API_CONTRACT.md. */
export const bookApi = {
  list: (signal?: AbortSignal) => api.get<BookResponse>("/customers-v2", { schema: bookResponseSchema, signal }),
  get: (id: string, signal?: AbortSignal) => api.get<BookDetail>(`/customers-v2/${id}`, { schema: bookDetailSchema, signal }),

  followUps: (branchId: string, signal?: AbortSignal) => api.get<FollowUpsResponse>(`/customers-v2/follow-ups?branchId=${encodeURIComponent(branchId)}`, { schema: followUpsResponseSchema, signal }),
  /** Aprobar la tanda: a cada elegido con el texto que se leyó en la vista previa. */
  approve: (items: readonly { clientId: string; body: string }[]) => api.post<BatchResult>("/customers-v2/follow-ups/batch", { items }, { schema: batchResultSchema }),
  pause: (clientId: string, pausedUntil: string | null) => api.patch<unknown>(`/customers-v2/follow-ups/${clientId}`, { pausedUntil }),
  logCall: (clientId: string, outcome: CallOutcome) => api.post<unknown>(`/customers-v2/follow-ups/${clientId}/contact`, { outcome }),
  saveRules: (rules: FollowUpRulesInput) => api.put<{ rules: FollowUpRulesInput }>("/customers-v2/follow-ups/rules", rules, { schema: rulesResponseSchema }),
  /** `branch` limita a una sede; `months` dice cuántos meses de cohortes y de tendencia (6 o 12). */
  retention: (scope: RetentionScope, signal?: AbortSignal) => {
    const params = new URLSearchParams({ meses: String(scope.months) });
    if (scope.branch) params.set("sede", scope.branch);
    return api.get<RetentionReport>(`/customers-v2/retention?${params.toString()}`, { schema: retentionReportSchema, signal });
  },
  results: (signal?: AbortSignal) => api.get<FollowUpResults>("/customers-v2/follow-ups/results", { schema: followUpResultsSchema, signal }),
  clientFollowUp: (clientId: string, signal?: AbortSignal) => api.get<ClientFollowUp>(`/customers-v2/${clientId}/follow-up`, { schema: clientFollowUpSchema, signal }),
};
