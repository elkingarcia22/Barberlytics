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

export const accountLineSchema = z.object({ kind: z.enum(["service", "product"]), name: z.string(), qty: z.number(), amount: z.number(), /** Quién vendió el producto; `null` si la venta es de la barbería. */ seller: z.string().nullable().optional() });
export type AccountLine = z.infer<typeof accountLineSchema>;

/** Un pago de la cuenta. Las devoluciones no van aquí, sino en `refunds`. */
export const accountPaymentSchema = z.object({
  id: z.string(),
  at: z.string(),
  /** En la caja, al reservar en línea o con lo que el cliente tenía a su favor. */
  kind: z.enum(["counter", "online", "own"]),
  method: z.string(),
  /** Con propina y recargo: lo que pasó de verdad por ese medio. */
  amount: z.number(),
  /** `voided` es un cobro que se borró después. */
  status: z.enum(["approved", "declined", "voided"]),
  /** El datáfono, el paquete o por qué se borró. */
  note: z.string().nullable(),
  /** En una transferencia, por dónde (Nequi, Zelle…). */
  via: z.string().optional(),
  /** La del procesador o la que dio el cliente. */
  reference: z.string().nullable(),
  by: z.string().nullable(),
});
export type AccountPayment = z.infer<typeof accountPaymentSchema>;

/** Un paso de la cita. `at` es `null` si pasó pero no quedó la hora. */
export const accountStepSchema = z.object({
  kind: z.enum(["booked", "moved", "arrived", "seated", "closed", "cancelled", "noShow", "missed"]),
  at: z.string().nullable(),
  by: z.string().nullable(),
  /** Al moverla: la fecha y hora de antes y la nueva. */
  from: z.string().optional(),
  to: z.string().optional(),
});
export type AccountStep = z.infer<typeof accountStepSchema>;

/** Lo que se sabe de una venta importada. Los textos del archivo van solo si no coincidieron con nada de aquí. */
export const importedSaleSchema = z.object({
  /** El archivo solo traía el día, sin la hora. */
  dayOnly: z.boolean(),
  /** Lo que ganó el barbero según el sistema anterior. */
  barberEarning: z.number().nullable(),
  barberInFile: z.string().nullable(),
  serviceInFile: z.string().nullable(),
  methodInFile: z.string().nullable(),
});
export type ImportedSale = z.infer<typeof importedSaleSchema>;

export const accountSchema = z.object({
  id: z.string(),
  /** La sucursal: se lee al mirar todas juntas. */
  branchId: z.string().optional(),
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
  /** Lo que se quedó el procesador de tarjetas. No es el recargo que se le cobra al cliente. */
  cardFee: z.number().default(0),
  /** Lo que llega al banco de lo cobrado con tarjeta; `null` si nada pasó por ahí. */
  cardDeposit: z.number().nullable().default(null),
  /** Cobros con tarjeta que se intentaron y no pasaron. */
  failedAttempts: z.number().default(0),
  /** Cada pago, del más antiguo al más reciente, también los rechazados y los borrados. */
  payments: z.array(accountPaymentSchema).optional(),
  /** El recorrido de la cita, en orden; vacío en una venta de mostrador. */
  steps: z.array(accountStepSchema).optional(),
  method: paymentMethodSchema.nullable(),
  /** Con pago mixto: cuánto fue en efectivo y cuánto con tarjeta. */
  split: z.object({ cash: z.number(), card: z.number() }).nullable().optional(),
  /** Las devoluciones, de la más antigua a la más reciente. */
  refunds: z.array(refundSchema).optional(),
  paidAt: z.string().nullable(),
  reference: z.string(),
  appointmentId: z.string().nullable(),
  durationMin: z.number().nullable(),
  /** Solo en una venta traída de otro sistema: no suma en las cifras del periodo. */
  imported: importedSaleSchema.optional(),
});
export type Account = z.infer<typeof accountSchema>;

/** Las cuentas de un cliente en las que entró o salió dinero, con su sucursal y cuándo pagó lo de adelantado. */
export const customerAccountSchema = accountSchema.extend({ branchId: z.string(), prepaidAt: z.string().nullable() });
export type CustomerAccount = z.infer<typeof customerAccountSchema>;
export const customerAccountsSchema = z.object({ items: z.array(customerAccountSchema) });
export type CustomerAccounts = z.infer<typeof customerAccountsSchema>;

/** Lo que suman las cuentas de un periodo. */
export const transactionsSummarySchema = z.object({
  /** Todo menos lo anulado. */
  billed: z.number(),
  billedCount: z.number(),
  collected: z.number(),
  collectedCount: z.number(),
  /** De lo facturado, qué parte ya entró. */
  collectedRate: z.number(),
  receivable: z.number(),
  openCount: z.number(),
  tips: z.number(),
  refunded: z.number(),
  refundedCount: z.number(),
  /** Lo de las citas canceladas o a las que no vinieron: va aparte de lo facturado. */
  voided: z.number(),
  voidedCount: z.number(),
  cardFee: z.number(),
  cardDeposit: z.number(),
});
export type TransactionsSummary = z.infer<typeof transactionsSummarySchema>;

export const transactionsResponseSchema = z.object({
  from: z.string(),
  to: z.string(),
  items: z.array(accountSchema),
  /** Cuántas hay en el periodo; más que `items` si la lista vino cortada por `limit`. */
  total: z.number().optional(),
  /** Cuántas son del origen pedido; más que `items` si vino cortada. Sin `origin`, igual que `total`. */
  matching: z.number().optional(),
  /** Cuántas del periodo son importadas, vengan o no en `items`. */
  imported: z.number().optional(),
  /** Con la lista cortada o de un solo origen, las cifras de todo el periodo. */
  summary: transactionsSummarySchema.extend({ byStatus: z.record(accountStatusSchema, z.number()) }).optional(),
});
/** Las cuentas de días anteriores sin cobrar y cuánto suman. */
export const unpaidAccountsSchema = z.object({ days: z.number(), items: z.array(accountSchema), total: z.number() });
export type UnpaidAccounts = z.infer<typeof unpaidAccountsSchema>;
export type TransactionsResponse = z.infer<typeof transactionsResponseSchema>;

export interface TransactionsParams {
  branchId: string;
  from: string;
  to: string;
  /** Cuántas cuentas a lo sumo, de la más reciente. Sin él, todas. */
  limit?: number;
  /** Solo las hechas aquí o solo las importadas. Las cifras siguen siendo de todo el periodo. */
  origin?: "app" | "imported";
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

/** Lo que se elige al devolver; `ownWords` pide escribir el motivo. */
export const refundReasonSchema = z.object({ id: z.string(), name: z.string(), ownWords: z.boolean().optional() });
export type RefundReason = z.infer<typeof refundReasonSchema>;
export const refundParamsSchema = z.object({ reasons: z.array(refundReasonSchema), givers: z.array(z.object({ id: z.string(), name: z.string() })), defaultGiverId: z.string().nullable() });
export type RefundParams = z.infer<typeof refundParamsSchema>;

/** Lo que se manda para devolver una cuenta, entera o en parte. */
export interface RefundInput {
  amount: number;
  /** El motivo, en palabras: el nombre del elegido o lo que se escribió. */
  reason: string;
  reasonId?: string;
  /** Quién devuelve; sin él, quien está dentro. */
  givenById?: string;
  to: "cash" | "card";
  /** Devolverle lo que pagó con lo suyo (saldo, sesión, cortesía). */
  returnWallet?: boolean;
  /** Las líneas que se devuelven (los productos vuelven al inventario). Sin ellas, es solo un monto. */
  items?: RefundItem[];
}
