import { z } from "zod";

/** Lo que un cliente tiene con la barbería y todavía puede usar: membresía, paquetes, saldo, cupones y tarjetas de regalo. Lo lee también la app. */
export const holdingsSchema = z.object({
  membership: z.object({ every: z.number(), progress: z.number(), available: z.number(), reward: z.string(), rewardValue: z.number(), rewardServiceId: z.string().optional() }).nullable(),
  packages: z.array(z.object({ id: z.string(), name: z.string(), service: z.string(), serviceId: z.string().optional(), remaining: z.number(), total: z.number(), expiresAt: z.string() })),
  credit: z.number(),
  /** Cupones suyos, de un solo uso (el descuento del seguimiento): la caja los ofrece. */
  coupons: z.array(z.object({ code: z.string(), pct: z.number(), validTo: z.string() })).default([]),
  giftCards: z.array(z.object({ code: z.string(), recipientName: z.string(), initial: z.number(), balance: z.number(), createdAt: z.string(), sent: z.object({ status: z.enum(["scheduled", "sent", "failed"]), at: z.string() }).nullable().optional() })),
});
export type RelationshipHoldings = z.infer<typeof holdingsSchema>;
