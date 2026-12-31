import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import type { NoteInput } from "@/features/calendar/types";
import { holdingsSchema, type RelationshipHoldings } from "@/features/customers/relationshipHoldings";
import { customerDetailSchema, type BlockChange, type CustomerDetail, type CustomerInput } from "@/features/customers/types";
import { clientTouchesSchema, type ClientTouches } from "@/features/customers2/touches";
import { bookDetailSchema, bookResponseSchema, type BookDetail, type BookResponse, type BookRow } from "@/features/customers2/types";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";

/**
 * Los clientes en la app, con el contrato de la web (`docs/API_CONTRACT.md`). Todas las claves empiezan por de quién
 * son los datos (`scopeKey`): un rol no lee la caché de otro.
 */
const keys = {
  all: (scope: string) => ["customers", scope] as const,
  list: (scope: string) => ["customers", scope, "list"] as const,
  book: (scope: string, id: string) => ["customers", scope, "book", id] as const,
  file: (scope: string, id: string) => ["customers", scope, "file", id] as const,
  consent: (scope: string, id: string) => ["customers", scope, "consent", id] as const,
  holdings: (scope: string, id: string) => ["customers", scope, "holdings", id] as const,
  touches: (scope: string, id: string) => ["customers", scope, "touches", id] as const,
};

const isMine = (row: BookRow, memberId: string | undefined) => Boolean(memberId) && (row.preferredBarberId === memberId || row.state.relationship.barberId === memberId);

/**
 * Si este cliente lo puede ver quien mira. El servidor ya recorta al barbero a los suyos; «Ver como» un barbero no
 * cambia lo que manda (la sesión es de quien mira), así que ahí se recorta en la app.
 */
export function useCanSeeCustomer(): (row: BookRow) => boolean {
  const { access } = useSession();
  const mustTrim = access.previewing && access.isBarber;
  const memberId = access.member?.id;
  return (row) => !mustTrim || isMine(row, memberId);
}

/** Los clientes de quien mira, y los barberos para decir sus nombres. */
export function useCustomers(wanted = true) {
  const { status, scopeKey } = useSession();
  const canSee = useCanSeeCustomer();
  return useQuery({
    queryKey: keys.list(scopeKey),
    enabled: wanted && status === "authenticated",
    queryFn: ({ signal }) => api.get<BookResponse>("/customers-v2", { schema: bookResponseSchema, signal }),
    select: ({ items, barbers }) => ({ items: items.filter(canSee) as readonly BookRow[], barbers }),
  });
}

/** Cómo está el cliente y todas sus visitas. */
export function useCustomerBook(id: string) {
  const { status, scopeKey } = useSession();
  return useQuery({
    queryKey: keys.book(scopeKey, id),
    enabled: status === "authenticated" && id !== "",
    queryFn: ({ signal }) => api.get<BookDetail>(`/customers-v2/${encodeURIComponent(id)}`, { schema: bookDetailSchema, signal }),
  });
}

/** Sus datos: contacto, cumpleaños, notas, invitados y su última fórmula. */
export function useCustomerFile(id: string) {
  const { status, scopeKey } = useSession();
  return useQuery({
    queryKey: keys.file(scopeKey, id),
    enabled: status === "authenticated" && id !== "",
    queryFn: ({ signal }) => api.get<CustomerDetail>(`/customers/${encodeURIComponent(id)}`, { schema: customerDetailSchema, signal }),
  });
}

const consentSchema = z.object({ consent: z.object({ health: z.object({ accepted: z.boolean() }).nullable().optional() }) });

/** Si aceptó que se guarden sus datos de salud. Sin ese permiso no se anotan alergias ni medicamentos. */
export function useHealthConsent(id: string) {
  const { status, scopeKey } = useSession();
  return useQuery({
    queryKey: keys.consent(scopeKey, id),
    enabled: status === "authenticated" && id !== "",
    queryFn: ({ signal }) => api.get<z.infer<typeof consentSchema>>(`/customers/${encodeURIComponent(id)}/relationship`, { schema: consentSchema, signal }),
    select: ({ consent }) => consent.health?.accepted === true,
  });
}

/** Lo que tiene con la barbería y puede usar: membresía, saldo, paquetes, cupones y tarjetas de regalo. */
export function useCustomerHoldings(id: string, wanted = true) {
  const { status, scopeKey } = useSession();
  return useQuery({
    queryKey: keys.holdings(scopeKey, id),
    enabled: wanted && status === "authenticated" && id !== "",
    queryFn: ({ signal }) => api.get<RelationshipHoldings>(`/customers/${encodeURIComponent(id)}/relationship`, { schema: holdingsSchema, signal }),
  });
}

/** Cada mensaje que le llegó: momentos, campañas y seguimientos. */
export function useCustomerTouches(id: string, wanted = true) {
  const { status, scopeKey } = useSession();
  return useQuery({
    queryKey: keys.touches(scopeKey, id),
    enabled: wanted && status === "authenticated" && id !== "",
    queryFn: ({ signal }) => api.get<ClientTouches>(`/customers-v2/${encodeURIComponent(id)}/touches`, { schema: clientTouchesSchema, signal }),
  });
}

/** Lo que cambia un cliente cambia también la lista, su ficha y la agenda (su nombre, sus alergias): se piden de nuevo. */
function useRefreshCustomers() {
  const queryClient = useQueryClient();
  const { scopeKey } = useSession();
  return (customer?: CustomerDetail) => {
    if (customer) queryClient.setQueryData(keys.file(scopeKey, customer.id), customer);
    void queryClient.invalidateQueries({ queryKey: keys.all(scopeKey) });
    void queryClient.invalidateQueries({ queryKey: ["calendar", scopeKey] });
  };
}

export function useSaveCustomer() {
  const refresh = useRefreshCustomers();
  return useMutation({
    mutationFn: ({ id, input, branchId }: { id: string | null; input: CustomerInput; branchId: string | null }) =>
      id === null
        ? api.post<CustomerDetail>("/customers", { ...input, branchId }, { schema: customerDetailSchema })
        : api.patch<CustomerDetail>(`/customers/${encodeURIComponent(id)}`, input, { schema: customerDetailSchema }),
    onSuccess: refresh,
  });
}

export function useSetCustomerBlocked() {
  const refresh = useRefreshCustomers();
  return useMutation({
    mutationFn: ({ id, change }: { id: string; change: BlockChange }) => api.patch<CustomerDetail>(`/customers/${encodeURIComponent(id)}`, change, { schema: customerDetailSchema }),
    onSuccess: refresh,
  });
}

/** Borrado lógico: sale de la lista; sus citas y sus cobros se conservan. */
export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  const { scopeKey } = useSession();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/customers/${encodeURIComponent(id)}`),
    // Solo la lista: su ficha sigue abierta un instante y pedirla otra vez daría «no existe».
    onSuccess: () => Promise.all([queryClient.invalidateQueries({ queryKey: keys.list(scopeKey) }), queryClient.invalidateQueries({ queryKey: ["calendar", scopeKey] })]),
  });
}

export function useAddCustomerNote() {
  const refresh = useRefreshCustomers();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: NoteInput }) => api.post<unknown>(`/clients/${encodeURIComponent(id)}/notes`, input),
    onSuccess: () => refresh(),
  });
}
