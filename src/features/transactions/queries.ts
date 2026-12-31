import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { describeError } from "@/lib/api";
import { transactionsApi } from "./api";
import type { RefundInput, TransactionsParams } from "./types";

export const transactionKeys = {
  all: ["transactions"] as const,
  list: (params: TransactionsParams) => [...transactionKeys.all, "list", params] as const,
  customer: (customerId: string) => [...transactionKeys.all, "customer", customerId] as const,
};

export function useTransactionsQuery(params: TransactionsParams) {
  return useQuery({
    queryKey: transactionKeys.list(params),
    queryFn: ({ signal }) => transactionsApi.list(params, signal),
    /* Al cambiar de periodo se conserva el anterior en pantalla mientras llega el nuevo. */
    placeholderData: keepPreviousData,
  });
}

/** Los pagos de un cliente. Devolver uno los vuelve a pedir, como a todas las cuentas. */
export function useCustomerAccounts(customerId: string, enabled = true) {
  return useQuery({ queryKey: transactionKeys.customer(customerId), queryFn: ({ signal }) => transactionsApi.ofCustomer(customerId, signal), enabled: enabled && customerId !== "" });
}

/** Las cuentas de días anteriores que nadie cobró: el aviso de Transacciones. */
export function useUnpaidAccounts(branchId: string) {
  return useQuery({ queryKey: [...transactionKeys.all, "unpaid", branchId], queryFn: ({ signal }) => transactionsApi.unpaid(branchId, signal) });
}

/** Devolver: vuelve a pedir las cuentas, la agenda y la nómina, que cuentan lo devuelto. */
export function useRefundAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ appointmentId, input }: { appointmentId: string; input: RefundInput }) => transactionsApi.refund(appointmentId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: transactionKeys.all });
      void queryClient.invalidateQueries({ queryKey: ["payroll"] });
      void queryClient.invalidateQueries({ queryKey: ["calendar"] });
      // Lo que pagó con saldo, paquete o cortesía vuelve a su ficha.
      void queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: (error) => {
      const { title, description } = describeError(error);
      toast.error(title, { description });
    },
  });
}
