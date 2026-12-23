import type { AppMessageKey } from "@/app/i18n/types";
import type { MessageParams } from "@/i18n/translate";
import { accountStatusSchema, type Account, type AccountStatus } from "./types";

/** Lo que suman unas cuentas y cómo se dice qué se cobró. La leen la web y la app móvil. */

export interface TransactionsSummary {
  /** Lo que suman las cuentas que cuentan: todo menos lo anulado. */
  billed: number;
  billedCount: number;
  collected: number;
  collectedCount: number;
  /** De lo facturado, qué parte ya entró. */
  collectedRate: number;
  receivable: number;
  openCount: number;
  tips: number;
  refunded: number;
  refundedCount: number;
}

export const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

export function summarize(accounts: readonly Account[]): TransactionsSummary {
  const counted = accounts.filter((account) => account.status !== "void");
  const billed = sum(counted.map((account) => account.total));
  // Lo pagado al reservar en línea ya entró aunque la cita siga abierta: cuenta como cobrado, no como por cobrar.
  const withMoney = accounts.filter((account) => account.status !== "void" && account.collected > 0);
  const collected = sum(withMoney.map((account) => account.collected));
  const open = accounts.filter((account) => account.status === "open" && account.balance > 0);
  const refunded = accounts.filter((account) => account.status === "refunded");
  return {
    billed,
    billedCount: counted.length,
    collected,
    collectedCount: withMoney.length,
    collectedRate: billed === 0 ? 0 : Math.round((collected / billed) * 1000) / 10,
    receivable: sum(open.map((account) => account.balance)),
    openCount: open.length,
    tips: sum(accounts.map((account) => account.tip)),
    refunded: sum(refunded.map((account) => account.refunded)),
    refundedCount: refunded.length,
  };
}

export const countByStatus = (accounts: readonly Account[]): Readonly<Record<AccountStatus, number>> =>
  Object.fromEntries(accountStatusSchema.options.map((status) => [status, accounts.filter((account) => account.status === status).length])) as Record<AccountStatus, number>;

/** Qué se cobró, en una línea: «2 servicios · 1 producto». */
export function describeLines(account: Account, t: (key: AppMessageKey, params?: MessageParams) => string): string {
  const services = account.lines.filter((line) => line.kind === "service").length;
  const products = account.lines.filter((line) => line.kind === "product").reduce((total, line) => total + line.qty, 0);
  return [services > 0 ? t("transactions.services", { count: services }) : null, products > 0 ? t("transactions.products", { count: products }) : null].filter(Boolean).join(" · ");
}
