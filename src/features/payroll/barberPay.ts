import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { customerSchema } from "@/features/customers/types";
import { certificateSchema, disputeSchema, memberGoalSchema, rentStatementSchema, type IncomeCertificate, type MemberGoal, type MemberGoalInput, type PayDispute, type RentStatement } from "./barberPayModel";
import { payrollKeys } from "./queries";

/**
 * Lo del barbero además de su nómina del periodo (docs/API_CONTRACT.md, «Nómina › Del barbero» y «Equipo › Del
 * barbero»): estado de cuenta de la renta, certificado de ingresos, meta del ciclo, «Esto no cuadra», reputación y
 * clientes por volver. El servidor recorta al propio barbero; quien gestiona pide el de alguien con `memberId`.
 */

export { certificateSchema, disputeSchema, memberGoalSchema, rentStatementSchema, type IncomeCertificate, type MemberGoal, type MemberGoalInput, type PayDispute, type RentStatement } from "./barberPayModel";

const reviewSchema = z.object({ id: z.string(), clientName: z.string(), rating: z.number(), comment: z.string(), createdAt: z.string(), sample: z.boolean() });
export const reputationSchema = z.object({
  rating: z.number().nullable(),
  total: z.number(),
  sample: z.boolean(),
  last90: z.object({ rating: z.number().nullable(), count: z.number() }),
  previous90: z.object({ rating: z.number().nullable(), count: z.number() }),
  distribution: z.array(z.object({ stars: z.number(), count: z.number() })),
  themes: z.array(z.object({ id: z.enum(["punctual", "cut", "beard", "care", "wait"]), tone: z.enum(["positive", "negative"]), count: z.number() })),
  recent: z.array(reviewSchema),
});
export type Reputation = z.infer<typeof reputationSchema>;

export const dueClientsSchema = z.object({
  items: z.array(customerSchema.extend({ daysSince: z.number().nullable() })),
  nextSlot: z.object({ day: z.string(), time: z.string(), serviceId: z.string() }).nullable(),
});
export type DueClients = z.infer<typeof dueClientsSchema>;

const barberKeys = {
  all: [...payrollKeys.all, "barber"] as const,
  disputes: [...payrollKeys.all, "disputes"] as const,
};

export function useRentStatement(branchId: string, memberId: string | null, cycles = 8) {
  return useQuery({
    queryKey: [...barberKeys.all, "statement", branchId, memberId, cycles],
    queryFn: ({ signal }) => api.get<RentStatement>("/payroll/rent-statement", { query: { branchId, memberId: memberId ?? undefined, cycles }, schema: rentStatementSchema, signal }),
    enabled: branchId !== "",
  });
}

export function useIncomeCertificate(params: { branchId: string; memberId: string | null; from: string; to: string }) {
  return useQuery({
    queryKey: [...barberKeys.all, "certificate", params],
    queryFn: ({ signal }) => api.get<IncomeCertificate>("/payroll/certificate", { query: { ...params, memberId: params.memberId ?? undefined }, schema: certificateSchema, signal }),
    enabled: params.branchId !== "" && params.from !== "" && params.to !== "",
  });
}

export function useMemberGoal(branchId: string, memberId: string | null) {
  return useQuery({
    queryKey: [...barberKeys.all, "goal", branchId, memberId],
    queryFn: ({ signal }) => api.get<MemberGoal>("/payroll/goals", { query: { branchId, memberId: memberId ?? undefined }, schema: memberGoalSchema, signal }),
    enabled: branchId !== "",
  });
}

export function useSetMemberGoal(branchId: string, memberId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: MemberGoalInput) => api.put<MemberGoal>("/payroll/goals", { branchId, memberId, ...input }, { schema: memberGoalSchema }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: barberKeys.all }),
  });
}

export function usePayDisputes(params: { branchId: string; memberId?: string | null; status?: "open" | "answered" }) {
  return useQuery({
    queryKey: [...barberKeys.disputes, params],
    queryFn: ({ signal }) => api.get("/payroll/disputes", { query: { branchId: params.branchId, memberId: params.memberId ?? undefined, status: params.status }, schema: z.object({ items: z.array(disputeSchema) }), signal }),
    enabled: params.branchId !== "",
  });
}

export function usePayDisputeActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: barberKeys.disputes });
  const create = useMutation({
    mutationFn: (input: { branchId: string; from: string; to: string; appointmentId: string | null; message: string }) => api.post<PayDispute>("/payroll/disputes", input, { schema: disputeSchema }),
    onSuccess: refresh,
  });
  const answer = useMutation({ mutationFn: ({ id, answer: text }: { id: string; answer: string }) => api.post<PayDispute>(`/payroll/disputes/${id}/answer`, { answer: text }, { schema: disputeSchema }), onSuccess: refresh });
  return { create, answer };
}

export function useReputation(memberId: string | null) {
  return useQuery({
    queryKey: ["team", "reputation", memberId],
    queryFn: ({ signal }) => api.get<Reputation>(`/team/members/${memberId}/reputation`, { schema: reputationSchema, signal }),
    enabled: Boolean(memberId),
  });
}

export function useDueClients(branchId: string, memberId: string | null) {
  return useQuery({
    queryKey: ["team", "due-clients", branchId, memberId],
    queryFn: ({ signal }) => api.get<DueClients>(`/team/members/${memberId}/due-clients`, { query: { branchId }, schema: dueClientsSchema, signal }),
    enabled: Boolean(memberId) && branchId !== "",
  });
}
