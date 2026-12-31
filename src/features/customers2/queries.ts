import * as React from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { escalationOf, type EscalationRules, type FollowUpScope } from "@/features/customers/engine";
import { bookApi, type RetentionScope } from "./api";
import type { CallOutcome, FollowUpRulesInput } from "./followUpTypes";
import { NO_TOUCH_FILTERS, touchSummaryParams, type TouchSummaryFilters } from "./touches";

export const bookKeys = {
  all: ["customers-v2"] as const,
  list: () => [...bookKeys.all, "list"] as const,
  openMoments: () => [...bookKeys.all, "open-moments"] as const,
  upcoming: () => [...bookKeys.all, "upcoming"] as const,
  detail: (id: string) => [...bookKeys.all, "detail", id] as const,
  /** Sin `scope`, todas las partes (para invalidar); con él, la de Seguimiento o la de los momentos. */
  followUps: (branchId: string, scope?: FollowUpScope) => (scope ? ([...bookKeys.all, "follow-ups", branchId, scope] as const) : ([...bookKeys.all, "follow-ups", branchId] as const)),
  clientFollowUp: (id: string) => [...bookKeys.all, "client-follow-up", id] as const,
  retention: (scope?: RetentionScope) => (scope ? ([...bookKeys.all, "retention", scope.branch ?? "all", scope.months, scope.from ?? "", scope.to ?? "", new URLSearchParams(scope.filters ?? {}).toString()] as const) : ([...bookKeys.all, "retention"] as const)),
  results: (scope?: FollowUpScope) => (scope ? ([...bookKeys.all, "results", scope] as const) : ([...bookKeys.all, "results"] as const)),
  rules: () => [...bookKeys.all, "rules"] as const,
  touches: (id: string) => [...bookKeys.all, "touches", id] as const,
  moments: (filters: TouchSummaryFilters = NO_TOUCH_FILTERS) => [...bookKeys.all, "moments", touchSummaryParams(filters)] as const,
  touchSummary: (filters: TouchSummaryFilters = NO_TOUCH_FILTERS) => [...bookKeys.all, "touchSummary", touchSummaryParams(filters)] as const,
};

export function useRetentionQuery(scope: RetentionScope, enabled = true) {
  return useQuery({ queryKey: bookKeys.retention(scope), queryFn: ({ signal }) => bookApi.retention(scope, signal), enabled, placeholderData: (previous) => previous });
}

/** Los casos: por defecto los de Seguimiento (recuperar); los momentos son de Fidelización. */
export function useFollowUpResultsQuery(enabled = true, scope: FollowUpScope = "recovery") {
  return useQuery({ queryKey: bookKeys.results(scope), queryFn: ({ signal }) => bookApi.results(scope, signal), enabled });
}

export function useBookQuery() {
  return useQuery({ queryKey: bookKeys.list(), queryFn: ({ signal }) => bookApi.list(signal) });
}

/** El momento abierto de cada cliente (Fidelización), para filtrar la lista: solo dueño y administrador. */
export function useOpenMomentsQuery(enabled: boolean) {
  return useQuery({ queryKey: bookKeys.openMoments(), queryFn: ({ signal }) => bookApi.openMoments(signal), enabled });
}

export function useBookClientQuery(id: string) {
  return useQuery({ queryKey: bookKeys.detail(id), queryFn: ({ signal }) => bookApi.get(id, signal), enabled: id !== "" });
}

export function useFollowUpsQuery(branchId: string, scope: FollowUpScope = "recovery") {
  return useQuery({ queryKey: bookKeys.followUps(branchId, scope), queryFn: ({ signal }) => bookApi.followUps(branchId, scope, signal) });
}

export function useClientFollowUpQuery(id: string) {
  return useQuery({ queryKey: bookKeys.clientFollowUp(id), queryFn: ({ signal }) => bookApi.clientFollowUp(id, signal), enabled: id !== "" });
}

export function useClientTouchesQuery(id: string) {
  return useQuery({ queryKey: bookKeys.touches(id), queryFn: ({ signal }) => bookApi.touches(id, signal), enabled: id !== "" });
}

/** Lo que dejó cada momento; con los filtros del Resumen (periodo, barbero, servicios) si se le pasan. */
export function useMomentImpactQuery(filters: TouchSummaryFilters = NO_TOUCH_FILTERS) {
  return useQuery({ queryKey: bookKeys.moments(filters), queryFn: ({ signal }) => bookApi.moments(filters, signal), placeholderData: keepPreviousData });
}

export function useTouchSummaryQuery(filters: TouchSummaryFilters = NO_TOUCH_FILTERS) {
  // Al cambiar un filtro, lo anterior se queda a la vista mientras llega lo nuevo: el tablero no parpadea.
  return useQuery({ queryKey: bookKeys.touchSummary(filters), queryFn: ({ signal }) => bookApi.touchSummary(filters, signal), placeholderData: keepPreviousData });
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
