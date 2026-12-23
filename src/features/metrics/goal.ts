import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { monthGoalSchema, type MonthGoal } from "./goalModel";

export { monthGoalSchema, type MonthGoal } from "./goalModel";

const goalKey = (branchId: string, month: string) => ["reports", "goal", branchId, month] as const;

export function useMonthGoal(branchId: string, month: string) {
  return useQuery({
    queryKey: goalKey(branchId, month),
    queryFn: ({ signal }) => api.get<MonthGoal>(`/reports/goal?branchId=${encodeURIComponent(branchId)}&month=${month}`, { schema: monthGoalSchema, signal }),
    enabled: branchId !== "",
  });
}

/** Poner, cambiar o quitar (`null`) la meta del mes. */
export function useSetMonthGoal(branchId: string, month: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (revenue: number | null) => api.put<MonthGoal>("/reports/goal", { branchId, month, revenue }, { schema: monthGoalSchema }),
    onSuccess: (data) => queryClient.setQueryData(goalKey(branchId, month), data),
  });
}
