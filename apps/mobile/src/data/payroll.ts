import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { disputeSchema, memberGoalSchema, rentStatementSchema, type MemberGoal, type PayDispute, type RentStatement } from "@/features/payroll/barberPayModel";
import { payrollResponseSchema, type PayrollResponse } from "@/features/payroll/types";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";

/**
 * El pago del propio barbero, con el contrato de la web (`docs/API_CONTRACT.md`, «Nómina»). El servidor lo recorta a su
 * ficha; `memberId` va igual para que «Ver como» enseñe el de una persona y no la nómina entera.
 */
function usePayScope() {
  const { status, scopeKey, branch, access } = useSession();
  const memberId = access.isBarber ? (access.member?.id ?? "") : "";
  return { key: ["pay", scopeKey, branch?.id ?? ""] as const, branchId: branch?.id ?? "", memberId, enabled: status === "authenticated" && Boolean(branch) && memberId !== "" };
}

/** De Configuración › Nómina, solo lo que dice qué días abarca un ciclo. */
const cycleSchema = z.object({ cycle: z.enum(["weekly", "biweekly", "monthly"]), startDay: z.number() });

export function usePayCycle() {
  const { key, enabled } = usePayScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "cycle"], enabled, queryFn: ({ signal }) => api.get<z.infer<typeof cycleSchema>>("/settings/payrollCycle", { schema: cycleSchema, signal }) }));
}

export function useMyPay(period: { from: string; to: string } | null) {
  const { key, branchId, memberId, enabled } = usePayScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "period", period?.from, period?.to],
    enabled: enabled && period !== null,
    queryFn: ({ signal }) => api.get<PayrollResponse>("/payroll", { query: { branchId, memberId, from: period?.from, to: period?.to }, schema: payrollResponseSchema, signal }),
  }));
}

export function useMyGoal() {
  const { key, branchId, memberId, enabled } = usePayScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "goal"], enabled, queryFn: ({ signal }) => api.get<MemberGoal>("/payroll/goals", { query: { branchId, memberId }, schema: memberGoalSchema, signal }) }));
}

/** La renta ciclo por ciclo, con el saldo que se arrastra. Solo para quien renta su silla. */
export function useMyStatement(wanted: boolean) {
  const { key, branchId, memberId, enabled } = usePayScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "statement"], enabled: enabled && wanted, queryFn: ({ signal }) => api.get<RentStatement>("/payroll/rent-statement", { query: { branchId, memberId }, schema: rentStatementSchema, signal }) }));
}

const disputesSchema = z.object({ items: z.array(disputeSchema) });

export function useMyDisputes() {
  const { key, branchId, memberId, enabled } = usePayScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "disputes"], enabled, queryFn: ({ signal }) => api.get<z.infer<typeof disputesSchema>>("/payroll/disputes", { query: { branchId, memberId }, schema: disputesSchema, signal }) }));
}

export interface DisputeInput {
  from: string;
  to: string;
  /** Sin cita, el reclamo es de todo el periodo. */
  appointmentId: string | null;
  message: string;
}

export function useSendDispute() {
  const queryClient = useQueryClient();
  const { key, branchId } = usePayScope();
  const refresh = () => void queryClient.invalidateQueries({ queryKey: [...key, "disputes"] });
  return useMutation({
    mutationFn: (input: DisputeInput) => api.post<PayDispute>("/payroll/disputes", { ...input, branchId }, { schema: disputeSchema }),
    onSuccess: refresh,
    // «Ya hay un reclamo abierto por eso»: la lista tiene que enseñarlo.
    onError: refresh,
  });
}
