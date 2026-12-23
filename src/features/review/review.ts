import { useQuery } from "@tanstack/react-query";
import type { z } from "zod";
import { api } from "@/lib/api";
import { reviewSchema } from "./reviewModel";

/**
 * Revisión antes de cerrar: lo raro de una nómina o de una caja frente al historial y a las reglas,
 * para mirarlo antes de aprobar o cerrar. Ver docs/API_CONTRACT.md («Revisión antes de cerrar»).
 */

export * from "./reviewModel";

export const reviewApi = {
  payroll: (period: { branchId: string; from: string; to: string }, signal?: AbortSignal) => api.get<z.infer<typeof reviewSchema>>(`/payroll/review?${new URLSearchParams(period)}`, { schema: reviewSchema, signal }),
  register: (branchId: string, date: string, signal?: AbortSignal) => api.get<z.infer<typeof reviewSchema>>(`/register/review?${new URLSearchParams({ branchId, date })}`, { schema: reviewSchema, signal }),
};

export function usePayrollReview(period: { branchId: string; from: string; to: string }, enabled: boolean) {
  return useQuery({ queryKey: ["review", "payroll", period], queryFn: ({ signal }) => reviewApi.payroll(period, signal), enabled, staleTime: 0 });
}

export function useRegisterReview(branchId: string, date: string, enabled: boolean) {
  return useQuery({ queryKey: ["review", "register", branchId, date], queryFn: ({ signal }) => reviewApi.register(branchId, date, signal), enabled, staleTime: 0 });
}
