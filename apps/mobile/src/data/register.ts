import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import { appointmentSchema, saleSchema, type Appointment, type PaymentMethod, type ProductLine, type Sale } from "@/features/calendar/types";
import { categoriesResponseSchema } from "@/features/expenses/types";
import { reviewSchema } from "@/features/review/reviewModel";
import {
  cashMovementSchema,
  registerClosureSchema,
  registerDaySchema,
  type CashMovement,
  type CashMovementInput,
  type RegisterCloseInput,
  type RegisterClosure,
  type RegisterDay,
} from "@/features/transactions/registerModel";
import { transactionsResponseSchema, unpaidAccountsSchema, type RefundInput, type TransactionsResponse, type UnpaidAccounts } from "@/features/transactions/types";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";
import { useRefreshCalendar } from "./calendar";

/**
 * La caja en la app, con el contrato de la web (`docs/API_CONTRACT.md`, «Caja» y «Transacciones»). Todo cuelga de
 * `["register", de quién son los datos]`: un cobro desde la agenda lo pide de nuevo.
 */
function useRegisterScope() {
  const { status, scopeKey, branch, access } = useSession();
  // Los barberos no llevan la caja: su pestaña no existe y aquí tampoco se pide nada.
  return { key: ["register", scopeKey, branch?.id ?? ""] as const, branchId: branch?.id ?? "", enabled: status === "authenticated" && Boolean(branch) && !access.isBarber };
}

function useRefreshRegister() {
  const queryClient = useQueryClient();
  const { scopeKey } = useSession();
  return () => void queryClient.invalidateQueries({ queryKey: ["register", scopeKey] });
}

/** El cajón de un día: lo que entró, lo que se anotó y sus cierres. */
export function useRegisterDay(date: string) {
  const { key, branchId, enabled } = useRegisterScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "day", date],
    enabled,
    queryFn: ({ signal }) => api.get<RegisterDay>("/register", { query: { branchId, date }, schema: registerDaySchema, signal }),
  }));
}

/** Las cuentas de unos días: cada cita y cada venta de mostrador. */
export function useAccountsBetween(from: string, to: string) {
  const { key, branchId, enabled } = useRegisterScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "accounts", from, to],
    enabled,
    queryFn: ({ signal }) => api.get<TransactionsResponse>("/transactions", { query: { branchId, from, to }, schema: transactionsResponseSchema, signal }),
  }));
}

export const useAccounts = (date: string) => useAccountsBetween(date, date);

/** Lo que quedó sin cobrar en días anteriores. */
export function useUnpaidAccounts() {
  const { key, branchId, enabled } = useRegisterScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "unpaid"],
    enabled,
    queryFn: ({ signal }) => api.get<UnpaidAccounts>("/transactions/unpaid", { query: { branchId }, schema: unpaidAccountsSchema, signal }),
  }));
}

/** Lo raro del día, para mirarlo antes de cerrar. */
export function useRegisterReview(date: string) {
  const { key, branchId, enabled } = useRegisterScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "review", date],
    enabled,
    queryFn: ({ signal }) => api.get<z.infer<typeof reviewSchema>>("/register/review", { query: { branchId, date }, schema: reviewSchema, signal }),
  }));
}

export function useExpenseCategories() {
  const { key, enabled } = useRegisterScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "expenseCategories"],
    enabled,
    queryFn: ({ signal }) => api.get<z.infer<typeof categoriesResponseSchema>>("/expenses/categories", { schema: categoriesResponseSchema, signal }),
  }));
}

/** Del equipo, lo justo para elegir a una persona. El contrato entero está en `features/team` de la web. */
const membersSchema = z.object({ items: z.array(z.object({ id: z.string(), firstName: z.string(), lastName: z.string(), status: z.string() })) });

export function useTeamNames(wanted: boolean) {
  const { key, branchId, enabled } = useRegisterScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "team"],
    enabled: enabled && wanted,
    queryFn: ({ signal }) => api.get<z.infer<typeof membersSchema>>("/team/members", { query: { branchId }, schema: membersSchema, signal }),
    select: ({ items }) => items.map((member) => ({ id: member.id, name: `${member.firstName} ${member.lastName}`.trim(), isActive: member.status === "active" })),
  }));
}

export function useAddMovement() {
  const refresh = useRefreshRegister();
  const { branch } = useSession();
  return useMutation({
    mutationFn: (input: Omit<CashMovementInput, "branchId">) => api.post<CashMovement>("/register/movements", { ...input, branchId: branch?.id }, { schema: cashMovementSchema, idempotent: true }),
    onSuccess: refresh,
    // Si otra persona cerró la caja mientras tanto, la pantalla tiene que enseñarlo.
    onError: refresh,
  });
}

export function useCloseRegister() {
  const refresh = useRefreshRegister();
  const { branch } = useSession();
  return useMutation({
    mutationFn: (input: Omit<RegisterCloseInput, "branchId">) => api.post<RegisterClosure>("/register/close", { ...input, branchId: branch?.id }, { schema: registerClosureSchema, idempotent: true }),
    onSuccess: refresh,
    // Si alguien la cerró antes, la pantalla tiene que enseñarlo.
    onError: refresh,
  });
}

export function useChargeShortage() {
  const refresh = useRefreshRegister();
  return useMutation({
    mutationFn: ({ closureId, memberId }: { closureId: string; memberId: string }) => api.post<RegisterClosure>(`/register/${encodeURIComponent(closureId)}/shortage`, { memberId }, { schema: registerClosureSchema, idempotent: true }),
    onSuccess: refresh,
  });
}

export interface SaleInput {
  items: readonly ProductLine[];
  method: PaymentMethod;
  sellerId: string | null;
}

export function useCreateSale() {
  const refresh = useRefreshRegister();
  const { branch } = useSession();
  return useMutation({
    mutationFn: (input: SaleInput) => api.post<Sale>("/sales", { ...input, branchId: branch?.id }, { schema: saleSchema, idempotent: true }),
    onSuccess: refresh,
  });
}

/** Devolver cambia la cita, la ficha del cliente y la caja. */
export function useRefund() {
  const refresh = useRefreshCalendar();
  return useMutation({
    mutationFn: ({ appointmentId, input }: { appointmentId: string; input: RefundInput }) => api.post<Appointment>(`/appointments/${encodeURIComponent(appointmentId)}/refund`, input, { schema: appointmentSchema, idempotent: true }),
    onSuccess: refresh,
    onError: refresh,
  });
}
