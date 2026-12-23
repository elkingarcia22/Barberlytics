import { z } from "zod";

import type { AppMessageKey } from "@/app/i18n/types";
import type { MessageParams } from "@/i18n/translate";

/**
 * Lo raro de una nómina o de una caja, sin pantalla: qué llega y cómo se dice. La leen la web y la app móvil.
 * Ver docs/API_CONTRACT.md («Revisión antes de cerrar»).
 */

export const findingSchema = z.object({
  id: z.string(),
  severity: z.enum(["high", "medium", "info"]),
  kind: z.string(),
  params: z.record(z.string(), z.union([z.string(), z.number()])),
  appointmentId: z.string().optional(),
  date: z.string().optional(),
  memberId: z.string().optional(),
});
export const reviewSchema = z.object({ items: z.array(findingSchema) });

export type Finding = z.infer<typeof findingSchema>;
export type Severity = Finding["severity"];

/** Lo grave hay que marcarlo como revisado antes de aprobar o cerrar; lo demás se puede pasar. */
export const needsAcknowledge = (items: readonly Finding[]): boolean => items.some((item) => item.severity === "high");

export const SEVERITY_KEYS = { high: "review.severity.high", medium: "review.severity.medium", info: "review.severity.info" } as const satisfies Record<Severity, AppMessageKey>;

export const KIND_KEYS = {
  netChange: "review.kind.netChange",
  salaryNoServices: "review.kind.salaryNoServices",
  rentOwed: "review.kind.rentOwed",
  tipOutlier: "review.kind.tipOutlier",
  zeroSale: "review.kind.zeroSale",
  newClientRepeat: "review.kind.newClientRepeat",
  bigAdjustment: "review.kind.bigAdjustment",
  duplicateAdjustment: "review.kind.duplicateAdjustment",
  duplicateCharge: "review.kind.duplicateCharge",
  duplicateSale: "review.kind.duplicateSale",
  bigDiscount: "review.kind.bigDiscount",
  bigRefund: "review.kind.bigRefund",
  selfRefund: "review.kind.selfRefund",
  openAccounts: "review.kind.openAccounts",
} as const satisfies Record<string, AppMessageKey>;

/** Los parámetros que son dinero se escriben con la moneda de la sucursal. */
export const MONEY_PARAMS: ReadonlySet<string> = new Set(["net", "average", "salary", "amount", "tip", "sale", "total", "discount"]);

export const ADJUSTMENT_KIND_KEYS = { bonus: "payroll.adjustment.bonus", deduction: "payroll.adjustment.deduction", advance: "payroll.adjustment.advance" } as const satisfies Record<string, AppMessageKey>;

/** Una alerta en una frase: «Propina de $40 sobre una cuenta de $30…». */
export function describeFinding(t: (key: AppMessageKey, params?: MessageParams) => string, formatMoney: (value: number) => string, item: Finding): string {
  const key: AppMessageKey | undefined = KIND_KEYS[item.kind as keyof typeof KIND_KEYS];
  if (!key) return item.kind;
  const params = Object.fromEntries(Object.entries(item.params).map(([name, value]) => [name, MONEY_PARAMS.has(name) && typeof value === "number" ? formatMoney(value) : value]));
  const adjustmentKind = ADJUSTMENT_KIND_KEYS[String(item.params.adjustmentKind) as keyof typeof ADJUSTMENT_KIND_KEYS];
  const change = typeof item.params.change === "number" ? `${item.params.change > 0 ? "+" : ""}${item.params.change}` : undefined;
  return t(key, { ...params, ...(adjustmentKind ? { adjustmentKind: t(adjustmentKind) } : {}), ...(change ? { change } : {}) });
}
