import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { incomeStatementSchema, type IncomeStatement } from "./incomeModel";

export * from "./incomeModel";

export function useIncomeStatement(branchId: string, month: string) {
  return useQuery({
    queryKey: ["reports", "income", branchId, month],
    queryFn: ({ signal }) => api.get<IncomeStatement>(`/reports/income?branchId=${encodeURIComponent(branchId)}&month=${month}`, { schema: incomeStatementSchema, signal }),
    enabled: branchId !== "",
  });
}
