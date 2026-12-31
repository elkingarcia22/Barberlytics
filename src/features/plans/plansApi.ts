import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { billingSchema, type BillingSettings } from "@/features/settings/settingsTypes";
import { settingsKeys } from "@/features/settings/settingsQueries";
import { planPaymentSchema, planStateSchema, plansSchema, type PlanPayment, type PlanState, type Plans } from "./plansTypes";

/** Contrato de planes; ver docs/API_CONTRACT.md, «Plan y suscripción». */
export const plansApi = {
  plans: (signal?: AbortSignal) => api.get<Plans>("/plans", { schema: plansSchema, signal }),
  payment: (id: string, signal?: AbortSignal) => api.get<PlanPayment>(`/plans/payments/${encodeURIComponent(id)}`, { schema: planPaymentSchema, signal }),
  /** Lo que haría la pasarela al volver: aprobado o rechazado. */
  resolve: (id: string, approved: boolean) => api.post<PlanPayment>(`/plans/payments/${encodeURIComponent(id)}/resolve`, { approved }, { schema: planPaymentSchema }),
  state: (signal?: AbortSignal) => api.get<PlanState>("/plan/state", { schema: planStateSchema, signal }),
  startPayment: (body: { kind: PlanPayment["kind"]; planId?: string; packageId?: string }) => api.post<PlanPayment>("/plan/payments", body, { schema: planPaymentSchema }),
  setDefaultCard: (id: string) => api.post<BillingSettings>(`/plan/cards/${encodeURIComponent(id)}/default`, {}, { schema: billingSchema }),
  removeCard: (id: string) => api.delete<BillingSettings>(`/plan/cards/${encodeURIComponent(id)}`, { schema: billingSchema }),
};

export const planKeys = { all: ["plan"] as const, plans: ["plan", "list"] as const, state: ["plan", "state"] as const, payment: (id: string) => ["plan", "payment", id] as const };

export const usePlans = () => useQuery({ queryKey: planKeys.plans, queryFn: ({ signal }) => plansApi.plans(signal) });
export const usePlanPayment = (id: string) => useQuery({ queryKey: planKeys.payment(id), queryFn: ({ signal }) => plansApi.payment(id, signal), enabled: id !== "", retry: false });
export const usePlanState = () => useQuery({ queryKey: planKeys.state, queryFn: ({ signal }) => plansApi.state(signal), staleTime: 5 * 60_000 });
export const useStartPlanPayment = () => useMutation({ mutationFn: plansApi.startPayment });

/** Aprobar o rechazar cambia el plan, las tarjetas y las facturas: se vuelve a pedir todo eso. */
export function useResolvePlanPayment(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (approved: boolean) => plansApi.resolve(id, approved),
    onSuccess: async (payment) => {
      client.setQueryData(planKeys.payment(id), payment);
      await Promise.all([client.invalidateQueries({ queryKey: planKeys.state }), client.invalidateQueries({ queryKey: settingsKeys.section("billing") }), client.invalidateQueries({ queryKey: ["messaging"] })]);
    },
  });
}

export function usePlanCards() {
  const client = useQueryClient();
  const onSuccess = (billing: BillingSettings) => client.setQueryData(settingsKeys.section("billing"), billing);
  return { setDefault: useMutation({ mutationFn: plansApi.setDefaultCard, onSuccess }), remove: useMutation({ mutationFn: plansApi.removeCard, onSuccess }) };
}
