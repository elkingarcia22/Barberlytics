import { api } from "@/lib/api";
import type { NoteInput } from "@/features/calendar/types";
import { customerDetailSchema, customersResponseSchema, guestConvertedSchema, type BlockChange, type CustomerDetail, type CustomerInput, type CustomersResponse, type GuestConverted, type GuestConvertInput, type GuestInput } from "./types";

/** Contrato de clientes; ver docs/API_CONTRACT.md. */
export const customersApi = {
  list: (signal?: AbortSignal) => api.get<CustomersResponse>("/customers", { schema: customersResponseSchema, signal }),
  get: (id: string, signal?: AbortSignal) => api.get<CustomerDetail>(`/customers/${id}`, { schema: customerDetailSchema, signal }),
  create: (input: CustomerInput, branchId: string) => api.post<CustomerDetail>("/customers", { ...input, branchId }, { schema: customerDetailSchema }),
  update: (id: string, input: CustomerInput) => api.patch<CustomerDetail>(`/customers/${id}`, input, { schema: customerDetailSchema }),
  /** Borrado lógico: sale del directorio; sus citas y cobros pasados se conservan. */
  remove: (id: string) => api.delete<void>(`/customers/${id}`),
  /** Bloquear lleva el motivo; desbloquear, no. */
  setBlocked: (id: string, change: BlockChange) => api.patch<CustomerDetail>(`/customers/${id}`, change, { schema: customerDetailSchema }),
  /** «Reserva y pago solo en línea»: viaja solo, sin la ficha entera. */
  setOnlineOnly: (id: string, onlineOnly: boolean) => api.patch<CustomerDetail>(`/customers/${id}`, { onlineOnly }, { schema: customerDetailSchema }),
  /** La nota es del cliente de la agenda: mismo endpoint que usa la cita. */
  addNote: (id: string, input: NoteInput) => api.post<unknown>(`/clients/${id}/notes`, input),
  addGuest: (id: string, input: GuestInput) => api.post<CustomerDetail>(`/customers/${id}/guests`, input, { schema: customerDetailSchema }),
  updateGuest: (id: string, guestId: string, input: GuestInput) => api.patch<CustomerDetail>(`/customers/${id}/guests/${guestId}`, input, { schema: customerDetailSchema }),
  /** Con su propio celular pasa a ser cliente; si ese celular ya es de uno, se une a su ficha. */
  convertGuest: (id: string, guestId: string, input: GuestConvertInput) => api.post<GuestConverted>(`/customers/${id}/guests/${guestId}/convert`, input, { schema: guestConvertedSchema, idempotent: true }),
  removeGuest: (id: string, guestId: string) => api.delete<CustomerDetail>(`/customers/${id}/guests/${guestId}`, { schema: customerDetailSchema }),
};
