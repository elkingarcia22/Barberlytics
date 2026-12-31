import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { z } from "zod";

import { incomeStatementSchema, type IncomeStatement } from "@/features/expenses/incomeModel";
import { metricsBarbersSchema, metricsBusinessSchema, metricsCustomersSchema, metricsInsightsSchema, metricsMarketingSchema, type MetricsInsights, type MetricsParams } from "@/features/metrics/types";
import { weekReportSchema, type WeekReport } from "@/features/metrics/weekModel";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";

/** Las cifras del periodo, con el contrato de la web (`docs/API_CONTRACT.md`, «Métricas»). El servidor vuelve a recortarlas a cada rol. */
function useMetricsScope() {
  const { status, scopeKey, branch } = useSession();
  return { key: ["metrics", scopeKey] as const, branchId: branch?.id ?? "", enabled: status === "authenticated" && Boolean(branch) };
}

function usePeriodMetrics<T>(section: "business" | "customers" | "barbers" | "marketing", schema: z.ZodType<T>, params: MetricsParams, wanted: boolean) {
  const { key, enabled } = useMetricsScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, section, params],
    enabled: enabled && wanted && params.branchId !== "",
    // Al pasar de periodo se queda lo anterior hasta que llega lo nuevo: la pantalla no parpadea.
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => api.get<T>(`/metrics/${section}`, { query: { ...params }, schema, signal }),
  }));
}

export const useBusinessMetrics = (params: MetricsParams, wanted = true) => usePeriodMetrics("business", metricsBusinessSchema, params, wanted);
export const useCustomersMetrics = (params: MetricsParams, wanted = true) => usePeriodMetrics("customers", metricsCustomersSchema, params, wanted);
export const useBarbersMetrics = (params: MetricsParams, wanted = true) => usePeriodMetrics("barbers", metricsBarbersSchema, params, wanted);
export const useMarketingMetrics = (params: MetricsParams, wanted = true) => usePeriodMetrics("marketing", metricsMarketingSchema, params, wanted);

/** El diagnóstico de los últimos tres meses de la sucursal: no depende del periodo. */
export function useInsightsMetrics(wanted = true) {
  const { key, branchId, enabled } = useMetricsScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "insights", branchId], enabled: enabled && wanted, queryFn: ({ signal }) => api.get<MetricsInsights>("/metrics/insights", { query: { branchId }, schema: metricsInsightsSchema, signal }) }));
}

/** Los últimos siete días en cifras. De quien gestiona. */
export function useWeekReport(wanted = true) {
  const { key, branchId, enabled } = useMetricsScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "week", branchId], enabled: enabled && wanted, queryFn: ({ signal }) => api.get<WeekReport>("/reports/week", { query: { branchId }, schema: weekReportSchema, signal }) }));
}

/** El estado de resultados de un mes («2026-12»). De quien gestiona. */
export function useMonthIncome(month: string, wanted = true) {
  const { key, branchId, enabled } = useMetricsScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "income", branchId, month], enabled: enabled && wanted, queryFn: ({ signal }) => api.get<IncomeStatement>("/reports/income", { query: { branchId, month }, schema: incomeStatementSchema, signal }) }));
}
