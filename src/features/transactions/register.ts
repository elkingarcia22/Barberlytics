import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, describeError } from "@/lib/api";
import { cashMovementSchema, registerClosureSchema, registerDaySchema, type CashMovement, type CashMovementInput, type RegisterCloseInput, type RegisterClosure, type RegisterDay } from "./registerModel";

/**
 * El cierre de caja: lo que debía haber en efectivo al final del día (según las cuentas) frente a
 * lo que se contó. Contrato en docs/API_CONTRACT.md («Caja»).
 */

export * from "./registerModel";

export const registerApi = {
  day: (branchId: string, date: string, signal?: AbortSignal) => api.get<RegisterDay>("/register", { query: { branchId, date }, schema: registerDaySchema, signal }),
  close: (input: RegisterCloseInput) => api.post<RegisterClosure>("/register/close", input, { schema: registerClosureSchema, idempotent: true }),
  /** Carga el faltante del cierre a la nómina de esa persona (en su ciclo de pago). */
  chargeShortage: (closureId: string, memberId: string) => api.post<RegisterClosure>(`/register/${closureId}/shortage`, { memberId }, { schema: registerClosureSchema, idempotent: true }),
  addMovement: (input: CashMovementInput) => api.post<CashMovement>("/register/movements", input, { schema: cashMovementSchema, idempotent: true }),
};

const registerKeys = { day: (branchId: string, date: string) => ["register", branchId, date] as const };

export function useRegisterDay(branchId: string, date: string, enabled: boolean) {
  return useQuery({ queryKey: registerKeys.day(branchId, date), queryFn: ({ signal }) => registerApi.day(branchId, date, signal), enabled });
}

export function useCloseRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerApi.close,
    onSuccess: () => Promise.all([queryClient.invalidateQueries({ queryKey: ["register"] }), queryClient.invalidateQueries({ queryKey: ["expenses"] })]),
    onError: (error) => {
      const { title, description } = describeError(error);
      toast.error(title, { description });
    },
  });
}

export function useChargeShortage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ closureId, memberId }: { closureId: string; memberId: string }) => registerApi.chargeShortage(closureId, memberId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["register"] });
      void queryClient.invalidateQueries({ queryKey: ["payroll"] });
    },
    onError: (error) => {
      const { title, description } = describeError(error);
      toast.error(title, { description });
    },
  });
}

export function useAddCashMovement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerApi.addMovement,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["register"] }),
    onError: (error) => {
      const { title, description } = describeError(error);
      toast.error(title, { description });
    },
  });
}
