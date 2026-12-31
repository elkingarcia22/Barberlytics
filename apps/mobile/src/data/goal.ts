import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { monthGoalSchema, type MonthGoal } from "@/features/metrics/goalModel";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";

/** La meta de ingresos del mes («2026-12») y cómo va (`docs/API_CONTRACT.md`, «Reportes › Meta del mes»). Es de quien gestiona. */
function useGoalScope(month: string) {
  const { status, scopeKey, branch, access } = useSession();
  const isManager = access.role === "owner" || access.role === "admin";
  return { key: ["goal", scopeKey, branch?.id ?? "", month] as const, branchId: branch?.id ?? "", enabled: status === "authenticated" && Boolean(branch) && isManager };
}

export function useMonthGoal(month: string) {
  const { key, branchId, enabled } = useGoalScope(month);
  return useBranchQuery(useQuery({ queryKey: key, enabled, queryFn: ({ signal }) => api.get<MonthGoal>("/reports/goal", { query: { branchId, month }, schema: monthGoalSchema, signal }) }));
}

/** Poner, cambiar o quitar (`null`) la meta. */
export function useSetMonthGoal(month: string) {
  const queryClient = useQueryClient();
  const { key, branchId } = useGoalScope(month);
  return useMutation({
    mutationFn: (revenue: number | null) => api.put<MonthGoal>("/reports/goal", { branchId, month, revenue }, { schema: monthGoalSchema }),
    onSuccess: (goal) => queryClient.setQueryData(key, goal),
  });
}
