import type { AppMessageKey } from "@/app/i18n/types";
import { METHOD_KEYS, REFUND_TO_KEYS, type Account, type CustomerAccount } from "./types";

/**
 * Los pagos de un cliente como movimientos: cada cobro y cada devolución, con la fecha en que pasó. Una devolución de
 * hoy sobre una cuenta vieja sale hoy, y el periodo filtra por esa misma fecha.
 */

/** `online`: lo pagado al reservar de una cita que aún no se cobra (o se canceló). `credit`: volvió a su saldo. */
export type MovementMethod = NonNullable<Account["method"]> | "online" | "credit";

export interface PaymentMovement {
  id: string;
  kind: "charge" | "refund";
  /** Cuándo entró o salió el dinero. */
  date: string;
  method: MovementMethod;
  amount: number;
  /** El número con que se busca: el de la factura o el de la devolución. */
  reference: string | null;
  account: CustomerAccount;
}

export const MOVEMENT_METHOD_KEYS: Readonly<Record<MovementMethod, AppMessageKey>> = { ...METHOD_KEYS, online: "book.v2.paid.online", credit: REFUND_TO_KEYS.credit };

const round2 = (value: number): number => Math.round(value * 100) / 100;

function chargeOf(account: CustomerAccount): PaymentMovement[] {
  const base = { id: account.id, kind: "charge" as const, reference: account.invoice, account };
  if (account.method) return [{ ...base, date: account.paidAt ?? account.date, method: account.method, amount: round2(account.total + account.tip) }];
  const prepaid = account.prepaid ?? 0;
  return prepaid > 0 ? [{ ...base, date: account.prepaidAt ?? account.date, method: "online", amount: prepaid }] : [];
}

function refundsOf(account: CustomerAccount): PaymentMovement[] {
  return (account.refunds ?? []).map((refund, index) => ({
    id: `${account.id}-refund-${index}`,
    kind: "refund" as const,
    date: refund.at,
    // Sin dinero de por medio, lo que volvió fue lo suyo (saldo, sesión o cortesía).
    method: refund.amount > 0 ? refund.to : "credit",
    amount: refund.amount > 0 ? refund.amount : account.covered,
    reference: refund.reference ?? null,
    account,
  }));
}

/** Todos sus movimientos, del más nuevo al más viejo. */
export function paymentMovementsOf(accounts: readonly CustomerAccount[]): PaymentMovement[] {
  return accounts.flatMap((account) => [...chargeOf(account), ...refundsOf(account)]).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

const normalize = (text: string): string => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** ¿Lo que se busca está en sus números o en lo que se cobró? */
export function matchesPayment(movement: PaymentMovement, query: string): boolean {
  const needle = normalize(query.trim());
  const { account, reference } = movement;
  return needle === "" || [reference, account.invoice, account.reference, ...account.lines.map((line) => line.name)].some((text) => text !== null && normalize(text).includes(needle));
}

/** Cuánto pagó y cuánto se le devolvió en esos movimientos. */
export function paymentTotals(movements: readonly PaymentMovement[]): { paid: number; refunded: number } {
  const total = (kind: PaymentMovement["kind"]) => round2(movements.filter((item) => item.kind === kind).reduce((sum, item) => sum + item.amount, 0));
  return { paid: total("charge"), refunded: total("refund") };
}
