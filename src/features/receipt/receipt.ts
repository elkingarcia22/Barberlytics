import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/** El recibo público de una cuenta cobrada (docs/API_CONTRACT.md, «Transacciones › Recibo»). */

const receiptSchema = z.object({
  number: z.string(),
  paidAt: z.string(),
  visitAt: z.string().nullable(),
  currency: z.string(),
  branch: z.object({ name: z.string(), legalName: z.string(), taxId: z.string(), phone: z.string(), address: z.string() }),
  client: z.string().nullable(),
  lines: z.array(z.object({ kind: z.enum(["service", "product", "giftCard"]), name: z.string(), by: z.string().nullable(), qty: z.number(), amount: z.number() })),
  discount: z.number(),
  subtotal: z.number(),
  tax: z.number(),
  taxIncluded: z.boolean(),
  tip: z.number(),
  surcharge: z.number(),
  surchargeName: z.string().nullable(),
  total: z.number(),
  paidWith: z.array(z.object({ kind: z.enum(["online", "gift", "credit", "package", "courtesy", "cash", "card", "link", "transfer", "mixed"]), name: z.string().nullable(), amount: z.number() })),
  refunded: z.number(),
});
export type Receipt = z.infer<typeof receiptSchema>;

const receiptLinkSchema = z.object({ url: z.string(), total: z.number() });
export type ReceiptLink = z.infer<typeof receiptLinkSchema>;

/** Sin sesión: lo que ve el cliente al abrir su enlace. */
export function usePublicReceipt(token: string) {
  return useQuery({ queryKey: ["receipt", token], queryFn: ({ signal }) => api.get<Receipt>(`/receipts/${encodeURIComponent(token)}`, { schema: receiptSchema, signal }), retry: false });
}

/** El enlace del recibo de una cuenta cobrada. Pedirlo otra vez devuelve el mismo. */
export function useReceiptLink(accountId: string | null) {
  return useQuery({
    queryKey: ["receipt-link", accountId],
    queryFn: ({ signal }) => api.post<ReceiptLink>(`/transactions/${accountId}/receipt-link`, undefined, { schema: receiptLinkSchema, signal }),
    enabled: accountId !== null,
    gcTime: 0,
  });
}
