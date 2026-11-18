import { api } from "@/lib/api";
import { bookDetailSchema, bookResponseSchema, type BookDetail, type BookResponse } from "./types";

/** Contrato de «Clientes 2»; ver docs/API_CONTRACT.md. */
export const bookApi = {
  list: (signal?: AbortSignal) => api.get<BookResponse>("/customers-v2", { schema: bookResponseSchema, signal }),
  get: (id: string, signal?: AbortSignal) => api.get<BookDetail>(`/customers-v2/${id}`, { schema: bookDetailSchema, signal }),
};
