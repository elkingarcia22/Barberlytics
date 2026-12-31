import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import type { MessageChannel, MessageKind } from "@/features/calendar/messages";
import { customerMessageSchema } from "@/features/customers/relationship";

/** Los mensajes de todo el negocio: el saldo de SMS, el historial y las pruebas. Contrato en docs/API_CONTRACT.md, «Mensajes». */

export const smsPackageSchema = z.object({ id: z.string(), messages: z.number(), price: z.number() });
export type SmsPackage = z.infer<typeof smsPackageSchema>;

export const smsBalanceSchema = z.object({
  /** Sin tope: el plan no descuenta. */
  unlimited: z.boolean(),
  /** Los del plan y los comprados, y cuántos se han usado este mes. */
  included: z.number(),
  purchased: z.number(),
  used: z.number(),
  available: z.number(),
  /** Los correos no tienen cupo: solo se cuentan. */
  emailsSent: z.number(),
  /** El día en que se renuevan los del plan. */
  renewsAt: z.string(),
  packages: z.array(smsPackageSchema),
});
export type SmsBalance = z.infer<typeof smsBalanceSchema>;

const loggedMessageSchema = customerMessageSchema.extend({ /** La hora en la sucursal, sin zona. */ localAt: z.string(), client: z.object({ id: z.string(), name: z.string() }) });
const messagePageSchema = z.object({ items: z.array(loggedMessageSchema), total: z.number(), page: z.number(), pageSize: z.number() });
export type LoggedMessage = z.infer<typeof loggedMessageSchema>;

export interface MessageLogFilters {
  channel: MessageChannel | null;
  kind: MessageKind | null;
  from: string | null;
  to: string | null;
  /** Celular, correo o nombre del cliente. */
  q: string;
  page: number;
}

export type TestChannel = "sms" | "email";
export interface TestMessageInput {
  event: string;
  channel: TestChannel;
  language: "es" | "en";
}

const KEYS = { all: ["messaging"] as const, balance: ["messaging", "balance"] as const, log: (filters: MessageLogFilters) => ["messaging", "log", filters] as const };

export const useSmsBalance = (enabled = true) => useQuery({ queryKey: KEYS.balance, queryFn: ({ signal }) => api.get<SmsBalance>("/messages/balance", { schema: smsBalanceSchema, signal }), enabled });

export const useMessageLog = (filters: MessageLogFilters) =>
  useQuery({
    queryKey: KEYS.log(filters),
    queryFn: ({ signal }) =>
      api.get<z.infer<typeof messagePageSchema>>("/messages", {
        query: { channel: filters.channel ?? undefined, kind: filters.kind ?? undefined, from: filters.from ?? undefined, to: filters.to ?? undefined, q: filters.q.trim() || undefined, page: String(filters.page) },
        schema: messagePageSchema,
        signal,
      }),
    placeholderData: keepPreviousData,
  });

/** Una prueba al celular o al correo de quien la pide. */
export function useSendTest() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: TestMessageInput) => api.post<{ to: string }>("/messages/test", input, { schema: z.object({ to: z.string() }) }),
    onSuccess: () => client.invalidateQueries({ queryKey: KEYS.balance }),
  });
}
