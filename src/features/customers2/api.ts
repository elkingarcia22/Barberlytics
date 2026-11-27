import { api } from "@/lib/api";
import { batchResultSchema, clientFollowUpSchema, followUpResultsSchema, followUpRulesSchema, followUpsResponseSchema, type BatchResult, type CallOutcome, type ClientFollowUp, type FollowUpResults, type FollowUpRulesInput, type FollowUpsResponse } from "./followUpTypes";
import { retentionReportSchema, type RetentionReport } from "./retentionTypes";
import { bookDetailSchema, bookResponseSchema, type BookDetail, type BookResponse } from "./types";
import { z } from "zod";

const rulesResponseSchema = z.object({ rules: followUpRulesSchema });

/** Contrato de «Clientes 2»; ver docs/API_CONTRACT.md. */
export const bookApi = {
  list: (signal?: AbortSignal) => api.get<BookResponse>("/customers-v2", { schema: bookResponseSchema, signal }),
  get: (id: string, signal?: AbortSignal) => api.get<BookDetail>(`/customers-v2/${id}`, { schema: bookDetailSchema, signal }),

  followUps: (branchId: string, signal?: AbortSignal) => api.get<FollowUpsResponse>(`/customers-v2/follow-ups?branchId=${encodeURIComponent(branchId)}`, { schema: followUpsResponseSchema, signal }),
  /** Escribir a uno o a varios, con el texto que se leyó en la vista previa. */
  approve: (items: readonly { clientId: string; body: string }[]) => api.post<BatchResult>("/customers-v2/follow-ups/batch", { items }, { schema: batchResultSchema }),
  pause: (clientId: string, pausedUntil: string | null) => api.patch<unknown>(`/customers-v2/follow-ups/${clientId}`, { pausedUntil }),
  /** Descartar (o reabrir): deja de seguirlo hasta que alguien lo reabra. */
  discard: (clientId: string, discarded: boolean) => api.patch<unknown>(`/customers-v2/follow-ups/${clientId}`, { discarded }),
  /** Cómo fue la llamada (`call`) o qué respondió al mensaje (`whatsapp`). */
  logContact: (clientId: string, outcome: CallOutcome, channel: "call" | "whatsapp") => api.post<unknown>(`/customers-v2/follow-ups/${clientId}/contact`, { outcome, channel }),
  saveRules: (rules: FollowUpRulesInput) => api.put<{ rules: FollowUpRulesInput }>("/customers-v2/follow-ups/rules", rules, { schema: rulesResponseSchema }),
  retention: (signal?: AbortSignal) => api.get<RetentionReport>("/customers-v2/retention", { schema: retentionReportSchema, signal }),
  results: (signal?: AbortSignal) => api.get<FollowUpResults>("/customers-v2/follow-ups/results", { schema: followUpResultsSchema, signal }),
  clientFollowUp: (clientId: string, signal?: AbortSignal) => api.get<ClientFollowUp>(`/customers-v2/${clientId}/follow-up`, { schema: clientFollowUpSchema, signal }),
};
