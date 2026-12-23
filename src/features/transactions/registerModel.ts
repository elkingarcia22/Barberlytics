import { z } from "zod";

import type { AppMessageKey } from "@/app/i18n/types";
import type { MessageParams } from "@/i18n/translate";

/**
 * La caja sin pantalla: lo que llega del servidor, lo que se le manda y las cuentas del cierre. La leen la web y la app
 * móvil. Contrato en docs/API_CONTRACT.md («Caja»).
 */

export const registerExpectedSchema = z.object({
  /** `null` a ciegas: quien cuenta sin gestionar no ve el efectivo esperado hasta cerrar. */
  cash: z.number().nullable(),
  card: z.number(),
  link: z.number(),
  /** Lo que llegó por transferencia: va a la cuenta, no al cajón. */
  transfer: z.number().default(0),
  online: z.number(),
  refundsCash: z.number(),
  refundsCard: z.number(),
  accounts: z.number(),
  /** El efectivo que cobraron los barberos de renta: es de ellos y no entra al cajón. */
  renterCash: z.number().optional(),
  movementsIn: z.number().optional(),
  movementsOut: z.number().optional(),
});
export type RegisterExpected = z.infer<typeof registerExpectedSchema>;

export const registerClosureSchema = z.object({
  id: z.string(),
  date: z.string(),
  opening: z.number(),
  expectedCash: z.number(),
  counted: z.number(),
  difference: z.number(),
  note: z.string(),
  closedAt: z.string(),
  closedBy: z.string(),
  denominations: z.record(z.string(), z.number()).nullable().optional(),
  blind: z.boolean().optional(),
  /** El turno del día (1, 2…) y si cerró el día (`final`) o solo el turno. Sin ellos, un cierre del día de antes. */
  shift: z.number().optional(),
  from: z.string().nullable().optional(),
  final: z.boolean().optional(),
  /** A quién se le descontó el faltante en la nómina. */
  shortage: z.object({ memberId: z.string(), adjustmentId: z.string(), by: z.string(), at: z.string() }).nullable().optional(),
});
export type RegisterClosure = z.infer<typeof registerClosureSchema>;

export const cashMovementSchema = z.object({ id: z.string(), type: z.enum(["in", "out"]), amount: z.number(), reason: z.string(), at: z.string(), by: z.string(), expenseId: z.string().nullable().optional() });
export type CashMovement = z.infer<typeof cashMovementSchema>;

export const registerDaySchema = z.object({
  branchId: z.string(),
  date: z.string(),
  blind: z.boolean().optional(),
  expected: registerExpectedSchema,
  /** El cierre del día; `null` mientras la caja sigue abierta (aunque ya haya turnos cerrados). */
  closure: registerClosureSchema.nullable(),
  /** Todos los cierres del día, de turno y del día, en orden. */
  closures: z.array(registerClosureSchema).default([]),
  /** El turno abierto (o el último, con el día cerrado). */
  shift: z.number().default(1),
  /** Lo esperado y los movimientos cuentan desde aquí (el cierre del turno anterior). */
  since: z.string().nullable().default(null),
  movements: z.array(cashMovementSchema).optional(),
});
export type RegisterDay = z.infer<typeof registerDaySchema>;

export interface RegisterCloseInput {
  branchId: string;
  date: string;
  opening: number;
  counted: number;
  note: string;
  /** Lo contado por denominación; el servidor vuelve a sumarlo. */
  denominations?: Record<string, number> | null;
  /** `false` cierra solo el turno y deja la caja abierta para el siguiente; por defecto cierra el día. */
  final?: boolean;
}

export interface CashMovementInput {
  branchId: string;
  date: string;
  type: "in" | "out";
  amount: number;
  reason: string;
  /** Una salida que es un gasto de la barbería (caja menor): queda también en Gastos. */
  expense?: { categoryId: string; supplier?: string };
}

/** Lo que debería haber en efectivo: la base con la que abrió más lo que entró en el día. */
export const expectedInDrawer = (opening: number, expectedCash: number): number => Math.round((opening + expectedCash) * 100) / 100;

/** Cuánto sobra (positivo) o falta (negativo) frente a lo que debería haber. */
export const registerDifference = (counted: number, shouldHave: number): number => Math.round((counted - shouldHave) * 100) / 100;

/** Lo mínimo para que un motivo o la nota de una diferencia digan algo; el servidor pide lo mismo. */
export const MIN_REASON = 3;

/** «Cuadra», «Sobran $20» o «Faltan $20». */
export const differenceLabel = (t: (key: AppMessageKey, params?: MessageParams) => string, formatMoney: (value: number) => string, value: number): string =>
  value === 0 ? t("transactions.register.balanced") : value > 0 ? t("transactions.register.over", { amount: formatMoney(value) }) : t("transactions.register.short", { amount: formatMoney(-value) });
