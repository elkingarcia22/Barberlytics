import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { escalationOf, type EscalationRules } from "@/features/customers/engine";
import { bookApi, type RetentionScope } from "./api";
import type { CallOutcome, FollowUpRulesInput } from "./followUpTypes";

export const bookKeys = {
  all: ["customers-v2"] as const,
  list: () => [...bookKeys.all, "list"] as const,
  detail: (id: string) => [...bookKeys.all, "detail", id] as const,
  followUps: (branchId: string) => [...bookKeys.all, "follow-ups", branchId] as const,
  clientFollowUp: (id: string) => [...bookKeys.all, "client-follow-up", id] as const,
  retention: (scope?: RetentionScope) => (scope ? ([...bookKeys.all, "retention", scope.branch ?? "all", scope.months, scope.from ?? "", scope.to ?? "", new URLSearchParams(scope.filters ?? {}).toString()] as const) : ([...bookKeys.all, "retention"] as const)),
  results: () => [...bookKeys.all, "results"] as const,
  rules: () => [...bookKeys.all, "rules"] as const,
  touches: (id: string) => [...bookKeys.all, "touches", id] as const,
  moments: () => [...bookKeys.all, "moments"] as const,
  touchSummary: () => [...bookKeys.all, "touchSummary"] as const,
};

export function useRetentionQuery(scope: RetentionScope, enabled = true) {
  return useQuery({ queryKey: bookKeys.retention(scope), queryFn: ({ signal }) => bookApi.retention(scope, signal), enabled, placeholderData: (previous) => previous });
}

export function useFollowUpResultsQuery(enabled = true) {
  return useQuery({ queryKey: bookKeys.results(), queryFn: ({ signal }) => bookApi.results(signal), enabled });
}

export function useBookQuery() {
  return useQuery({ queryKey: bookKeys.list(), queryFn: ({ signal }) => bookApi.list(signal) });
}

export function useBookClientQuery(id: string) {
  return useQuery({ queryKey: bookKeys.detail(id), queryFn: ({ signal }) => bookApi.get(id, signal), enabled: id !== "" });
}

export function useFollowUpsQuery(branchId: string) {
  return useQuery({ queryKey: bookKeys.followUps(branchId), queryFn: ({ signal }) => bookApi.followUps(branchId, signal) });
}

export function useClientFollowUpQuery(id: string) {
  return useQuery({ queryKey: bookKeys.clientFollowUp(id), queryFn: ({ signal }) => bookApi.clientFollowUp(id, signal), enabled: id !== "" });
}

export function useClientTouchesQuery(id: string) {
  return useQuery({ queryKey: bookKeys.touches(id), queryFn: ({ signal }) => bookApi.touches(id, signal), enabled: id !== "" });
}

export function useMomentImpactQuery() {
  return useQuery({ queryKey: bookKeys.moments(), queryFn: ({ signal }) => bookApi.moments(signal) });
}

export function useTouchSummaryQuery() {
  return useQuery({ queryKey: bookKeys.touchSummary(), queryFn: ({ signal }) => bookApi.touchSummary(signal) });
}

/** Todo lo del seguimiento cambia la cola, la ficha y la franja de la lista: se refresca entero. */
function useRefreshBook() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: bookKeys.all });
}

export function useApproveBatch() {
  const refresh = useRefreshBook();
  return useMutation({ mutationFn: bookApi.approve, onSuccess: refresh });
}

export function usePauseFollowUp() {
  const refresh = useRefreshBook();
  return useMutation({ mutationFn: ({ clientId, pausedUntil }: { clientId: string; pausedUntil: string | null }) => bookApi.pause(clientId, pausedUntil), onSuccess: refresh });
}

export function useLogContact() {
  const refresh = useRefreshBook();
  return useMutation({ mutationFn: ({ clientId, outcome, channel, note }: { clientId: string; outcome: CallOutcome; channel: "call" | "whatsapp"; note?: string }) => bookApi.logContact(clientId, outcome, channel, note), onSuccess: refresh });
}

export function useDiscardFollowUp() {
  const refresh = useRefreshBook();
  return useMutation({ mutationFn: ({ clientId, discarded }: { clientId: string; discarded: boolean }) => bookApi.discard(clientId, discarded), onSuccess: refresh });
}

/** Las reglas del seguimiento, para su modal (en «Por hacer» ya vienen con la cola). */
export function useFollowUpRulesQuery(enabled = true) {
  return useQuery({ queryKey: bookKeys.rules(), queryFn: ({ signal }) => bookApi.rules(signal).then((response) => response.rules), enabled });
}

export function useSaveFollowUpRules() {
  const refresh = useRefreshBook();
  return useMutation({ mutationFn: (rules: FollowUpRulesInput) => bookApi.saveRules(rules), onSuccess: refresh });
}

/**
 * La escalada de la barbería (cuándo pasa de «Tarde» a «Se está yendo» y a «Perdido»), de sus reglas del seguimiento.
 * Mientras llegan, la de siempre: así las gráficas de la ficha usan los mismos umbrales que la lista y la cola.
 */
export function useShopEscalation(): EscalationRules {
  const { data } = useFollowUpRulesQuery();
  const chosen = data?.escalation;
  return React.useMemo(() => escalationOf(chosen), [chosen]);
}
