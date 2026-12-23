import { z } from "zod";
import type { AppMessageKey } from "@/app/i18n/types";
import { appointmentSourceSchema, appointmentStatusSchema, paymentMethodSchema, refundSchema, type RefundItem } from "@/features/calendar/types";

/**
 * Una «cuenta» es lo que se le cobra a alguien: cada cita es una y cada
 * venta de mostrador es otra. `open` aún no se ha cobrado, `paid` sí,
 * `refunded` se cobró y se devolvió, y `void` es una cita cancelada o a la
 * que no se presentaron: no se factura.
 */
export const accountStatusSchema = z.enum(["open", "paid", "refunded", "void"]);
export type AccountStatus = z.infer<typeof accountStatusSchema>;

export const accountLineSchema = z.object({ kind: z.enum(["service", "product"]), name: z.string(), qty: z.number(), amount: z.number() });
export type AccountLine = z.infer<typeof accountLineSchema>;

export const accountSchema = z.object({
  id: z.string(),
  kind: z.enum(["appointment", "sale"]),
  /** Cuándo es la cita o cuándo se hizo la venta. */
  date: z.string(),
  invoice: z.string().nullable(),
  client: z.object({ id: z.string(), name: z.string(), phone: z.string() }).nullable(),
  barber: z.string().nullable(),
  /** La ficha de equipo de quien atendió; `null` en una venta de mostrador. Con ella se recorta «lo suyo». */
  barberId: z.string().nullable().default(null),
  openedBy: z.string().nullable(),
  chargedBy: z.string().nullable(),
  status: accountStatusSchema,
  appointmentStatus: appointmentStatusSchema.nullable(),
  source: appointmentSourceSchema.nullable(),
  lines: z.array(accountLineSchema),
  subtotal: z.number(),
  /** Lo descontado al reservar en línea (cupón, cortesía, paquete). */
  discount: z.number().optional(),
  tax: z.number(),
  /** El recargo por tarjeta, como línea aparte (dentro de `total`). */
  surcharge: z.number().optional(),
  surchargeName: z.string().nullable().optional(),
  tip: z.number(),
  total: z.number(),
  /** Lo que ya se pagó al reservar en línea: la caja cobra solo el resto. */
  prepaid: z.number().optional(),
  /** Con qué se pagó en línea («card», «pse», «nequi»…), si se pagó algo. */
  onlineMethod: z.string().nullable().optional(),
  collected: z.number(),
  refunded: z.number(),
  /** Lo que pagó con lo suyo (saldo, sesión de paquete, cortesía): no se devuelve en dinero. */
  covered: z.number().default(0),
  /** Si lo suyo ya se le devolvió. */
  coveredReturned: z.boolean().default(false),
  balance: z.number(),
  method: paymentMethodSchema.nullable(),
  /** Con pago mixto: cuánto fue en efectivo y cuánto con tarjeta. */
  split: z.object({ cash: z.number(), card: z.number() }).nullable().optional(),
  /** Las devoluciones, de la más antigua a la más reciente. */
  refunds: z.array(refundSchema).optional(),
  paidAt: z.string().nullable(),
  reference: z.string(),
  appointmentId: z.string().nullable(),
  durationMin: z.number().nullable(),
});
export type Account = z.infer<typeof accountSchema>;

export const transactionsResponseSchema = z.object({ from: z.string(), to: z.string(), items: z.array(accountSchema) });
/** Las cuentas de días anteriores sin cobrar y cuánto suman. */
export const unpaidAccountsSchema = z.object({ days: z.number(), items: z.array(accountSchema), total: z.number() });
export type UnpaidAccounts = z.infer<typeof unpaidAccountsSchema>;
export type TransactionsResponse = z.infer<typeof transactionsResponseSchema>;

export interface TransactionsParams {
  branchId: string;
  from: string;
  to: string;
}

export const ACCOUNT_STATUS_KEYS: Readonly<Record<AccountStatus, AppMessageKey>> = {
  open: "transactions.status.open",
  paid: "transactions.status.paid",
  refunded: "transactions.status.refunded",
  void: "transactions.status.void",
};

export const ACCOUNT_STATUS_HINT_KEYS: Readonly<Record<AccountStatus, AppMessageKey>> = {
  open: "transactions.status.openHint",
  paid: "transactions.status.paidHint",
  refunded: "transactions.status.refundedHint",
  void: "transactions.status.voidHint",
};

export const METHOD_KEYS: Readonly<Record<NonNullable<Account["method"]>, AppMessageKey>> = {
  cash: "transactions.method.cash",
  card: "transactions.method.card",
  link: "transactions.method.link",
  mixed: "transactions.method.mixed",
  transfer: "transactions.method.transfer",
};

/** Con qué se pagó al reservar en línea; `shop` es el anticipo de quien paga el resto en la barbería. */
export const ONLINE_METHOD_KEYS: Readonly<Record<string, AppMessageKey>> = {
  card: "transactions.online.card",
  wallet: "transactions.online.wallet",
  pse: "transactions.online.pse",
  nequi: "transactions.online.nequi",
  credit: "transactions.online.credit",
  gift: "transactions.online.gift",
  shop: "transactions.online.shop",
};

export const REFUND_TO_KEYS: Readonly<Record<"cash" | "card" | "credit", AppMessageKey>> = {
  cash: "transactions.refund.toCash",
  card: "transactions.refund.toCard",
  credit: "transactions.refund.toCredit",
};

/** Lo que aún se puede devolver en dinero: lo que pagó con lo suyo no cuenta (vuelve a lo suyo). */
export const refundableOf = (account: Pick<Account, "total" | "tip" | "refunded"> & Partial<Pick<Account, "covered">>): number => Math.max(0, Math.round((account.total + account.tip - account.refunded - (account.covered ?? 0)) * 100) / 100);

/** Lo que se manda para devolver una cuenta, entera o en parte. */
export interface RefundInput {
  amount: number;
  reason: string;
  to: "cash" | "card";
  /** Devolverle lo que pagó con lo suyo (saldo, sesión, cortesía). */
  returnWallet?: boolean;
  /** Las líneas que se devuelven (los productos vuelven al inventario). Sin ellas, es solo un monto. */
  items?: RefundItem[];
}
