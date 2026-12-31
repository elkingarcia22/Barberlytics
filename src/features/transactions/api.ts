import { api } from "@/lib/api";
import { appointmentSchema, type Appointment } from "@/features/calendar/types";
import { customerAccountsSchema, refundParamsSchema, transactionsResponseSchema, unpaidAccountsSchema, type CustomerAccounts, type RefundInput, type RefundParams, type TransactionsParams, type TransactionsResponse, type UnpaidAccounts } from "./types";

/** Contrato de transacciones; ver docs/API_CONTRACT.md. */
export const transactionsApi = {
  list: (params: TransactionsParams, signal?: AbortSignal) => api.get<TransactionsResponse>("/transactions", { query: { ...params }, schema: transactionsResponseSchema, signal }),
  /** Las cuentas de días anteriores que nadie cobró (hasta 30 días atrás). */
  unpaid: (branchId: string, signal?: AbortSignal) => api.get<UnpaidAccounts>("/transactions/unpaid", { query: { branchId }, schema: unpaidAccountsSchema, signal }),
  /** Los pagos de un cliente, para su ficha. */
  ofCustomer: (customerId: string, signal?: AbortSignal) => api.get<CustomerAccounts>(`/customers/${customerId}/payments`, { schema: customerAccountsSchema, signal }),
  /** Devolver una cuenta cobrada (de una cita), entera o en parte. */
  refundParams: (appointmentId: string, signal?: AbortSignal) => api.get<RefundParams>(`/appointments/${appointmentId}/refund-params`, { signal, schema: refundParamsSchema }),
  refund: (appointmentId: string, input: RefundInput) => api.post<Appointment>(`/appointments/${appointmentId}/refund`, input, { schema: appointmentSchema, idempotent: true }),
};
