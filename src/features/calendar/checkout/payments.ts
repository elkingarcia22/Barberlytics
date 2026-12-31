import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { api, isApiError } from "@/lib/api";
import type { PayLinkRef } from "./payLines";

/** Lo que rodea al cobro: qué datáfonos están en línea y el enlace de pago (docs/API_CONTRACT.md, «Calendario»). */

const deviceStatusSchema = z.object({ items: z.array(z.object({ id: z.string(), online: z.boolean() })) });
const payLinkSchema = z.object({ token: z.string(), url: z.string(), amount: z.number() });
const payLinkStatusSchema = payLinkSchema.extend({ status: z.enum(["pending", "paid"]) });

type DeviceStatus = z.infer<typeof deviceStatusSchema>;
type PayLinkStatus = z.infer<typeof payLinkStatusSchema>;

/** Se pregunta al elegir tarjeta, cada vez: un datáfono se apaga entre un cobro y otro. */
export function useDeviceStatus(enabled: boolean) {
  return useQuery({ queryKey: ["devices", "status"], queryFn: ({ signal }) => api.get<DeviceStatus>("/devices/status", { schema: deviceStatusSchema, signal }), enabled, staleTime: 0, gcTime: 0 });
}

/** El enlace por ese monto. Pedirlo otra vez devuelve el mismo. */
export function usePayLink(appointmentId: string, amount: number) {
  return useQuery({
    queryKey: ["payment-link", appointmentId, amount],
    queryFn: ({ signal }) => api.post<PayLinkRef>(`/appointments/${appointmentId}/payment-link`, { amount }, { schema: payLinkSchema, signal }),
    enabled: amount > 0,
    gcTime: 0,
  });
}

export function useCheckPayLink() {
  return useMutation({ mutationFn: (token: string) => api.get<PayLinkStatus>(`/payment-links/${token}`, { schema: payLinkStatusSchema }) });
}

/** Por qué no pasó la tarjeta, si el error es del datáfono. */
export type CardProblem = "device_offline" | "card_declined";

export function cardProblemOf(error: unknown): CardProblem | null {
  if (!isApiError(error)) return null;
  const reason = (error.details as { reason?: unknown } | undefined)?.reason;
  return reason === "device_offline" || reason === "card_declined" ? reason : null;
}
