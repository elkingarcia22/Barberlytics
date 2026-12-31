import { z } from "zod";
import { planStatusSchema } from "@/features/settings/settingsTypes";

/** Los planes de Barberlytics y el pago de uno. Todo se cobra en dólares: es la cuenta de la barbería con Barberlytics. */

export const planSchema = z.object({
  id: z.string(),
  name: z.string(),
  cycle: z.enum(["monthly", "annual"]),
  /** Lo que vale cada mes; el anual se paga junto. */
  pricePerMonth: z.number(),
  months: z.number(),
  /** Descuento sobre el total, en porcentaje. */
  discount: z.number(),
});
export type Plan = z.infer<typeof planSchema>;

export const plansSchema = z.object({ items: z.array(planSchema), extraBranchPrice: z.number(), trialDays: z.number() });
export type Plans = z.infer<typeof plansSchema>;

/** Lo que pasa por la pasarela: comprar el primer plan, cambiarlo (o renovarlo) y guardar una tarjeta. */
export const planPaymentSchema = z.object({
  id: z.string(),
  kind: z.enum(["purchase", "change", "card", "sms"]),
  plan: planSchema.nullable(),
  /** El paquete de SMS que se compra. */
  sms: z.object({ packageId: z.string(), messages: z.number() }).nullable().optional(),
  branches: z.number(),
  amount: z.number(),
  status: z.enum(["pending", "approved", "declined"]),
  /** La tarjeta con la que se pagó, cuando ya se sabe. */
  card: z.object({ brand: z.string(), last4: z.string() }).nullable(),
  createdAt: z.string(),
});
export type PlanPayment = z.infer<typeof planPaymentSchema>;

/** Si la barbería puede usar la plataforma hoy; lo consulta cualquiera del equipo. */
export const planStateSchema = z.object({ status: planStatusSchema, name: z.string(), endsAt: z.string() });
export type PlanState = z.infer<typeof planStateSchema>;

const cents = (value: number): number => Math.round(value * 100) / 100;

export interface PlanTotal {
  /** Los meses del plan. */
  base: number;
  discount: number;
  /** Cuántas sucursales pasan de la primera, y lo que suman. */
  extraBranches: number;
  extra: number;
  total: number;
}

/** Lo que se paga: los meses del plan menos su descuento, más las sucursales adicionales de cada mes. */
export function planTotal(plan: Plan, branches: number, extraBranchPrice: number): PlanTotal {
  const base = cents(plan.pricePerMonth * plan.months);
  const discount = cents((base * plan.discount) / 100);
  const extraBranches = Math.max(0, branches - 1);
  const extra = cents(extraBranches * extraBranchPrice * plan.months);
  return { base, discount, extraBranches, extra, total: cents(base - discount + extra) };
}
