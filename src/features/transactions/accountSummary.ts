import type { AppMessageKey } from "@/app/i18n/types";
import type { MessageParams } from "@/i18n/translate";
import { accountStatusSchema, type Account, type AccountLine, type AccountStatus, type TransactionsSummary } from "./types";

/** Lo que suman unas cuentas y cómo se dice qué se cobró. La leen la web y la app móvil. */

type AccountMoney = Pick<Account, "status" | "total" | "collected" | "balance" | "tip" | "refunded"> & Partial<Pick<Account, "cardFee" | "cardDeposit" | "imported">>;

export const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

const cents = (value: number): number => Math.round(value * 100) / 100;

/** Las ventas importadas se ven, pero no suman: son de antes y ya se contaron en el otro sistema. */
export function summarize(all: readonly AccountMoney[]): TransactionsSummary {
  const accounts = all.filter((account) => !account.imported);
  const counted = accounts.filter((account) => account.status !== "void");
  const billed = sum(counted.map((account) => account.total));
  // Lo pagado al reservar en línea ya entró aunque la cita siga abierta: cuenta como cobrado, no como por cobrar.
  const withMoney = accounts.filter((account) => account.status !== "void" && account.collected > 0);
  const collected = sum(withMoney.map((account) => account.collected));
  const open = accounts.filter((account) => account.status === "open" && account.balance > 0);
  const refunded = accounts.filter((account) => account.status === "refunded");
  const voided = accounts.filter((account) => account.status === "void");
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
    voided: cents(sum(voided.map((account) => account.total))),
    voidedCount: voided.length,
    // Aquí cuentan todas: al anular o devolver, el procesador no regresa lo suyo.
    cardFee: cents(sum(accounts.map((account) => account.cardFee ?? 0))),
    cardDeposit: cents(sum(accounts.map((account) => account.cardDeposit ?? 0))),
  };
}

export const countByStatus = (accounts: readonly Pick<Account, "status">[]): Readonly<Record<AccountStatus, number>> =>
  Object.fromEntries(accountStatusSchema.options.map((status) => [status, accounts.filter((account) => account.status === status).length])) as Record<AccountStatus, number>;

/** Qué se cobró, en una línea: «2 servicios · 1 producto». */
export function describeLines(account: Account, t: (key: AppMessageKey, params?: MessageParams) => string): string {
  const services = account.lines.filter((line) => line.kind === "service").length;
  const products = account.lines.filter((line) => line.kind === "product").reduce((total, line) => total + line.qty, 0);
  return [services > 0 ? t("transactions.services", { count: services }) : null, products > 0 ? t("transactions.products", { count: products }) : null].filter(Boolean).join(" · ");
}

/** Qué es una línea y, si es un producto, quién lo vendió: «Producto · 2 unidades · Vendió Samuel Pardo». */
export function describeLine(line: AccountLine, t: (key: AppMessageKey, params?: MessageParams) => string): string {
  if (line.kind === "service") return t("transactions.detail.service");
  const seller = line.seller === undefined ? null : line.seller ? t("transactions.detail.soldBy", { name: line.seller }) : t("transactions.detail.soldByShop");
  return [t("transactions.detail.product", { count: line.qty }), seller].filter(Boolean).join(" · ");
}
