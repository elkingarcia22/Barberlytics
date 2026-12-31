import type { AppMessageKey } from "@/app/i18n/types";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { STATUS_KEYS } from "@/features/calendar/types";
import { maskPhone } from "@/features/customers/customersUtils";
import { AccountStatusBadge } from "./transactionsShared";
import { describeLines, sum } from "./accountSummary";
import { METHOD_KEYS, type Account } from "./types";

/**
 * Lo que la lista de transacciones sabe hacer con sus cuentas, sin JSX de
 * pantalla: las columnas. El resumen vive en `accountSummary.ts` y se calcula
 * sobre las cuentas del periodo, no sobre las filtradas.
 */

type Translate = (key: AppMessageKey, params?: Readonly<Record<string, string | number>>) => string;

/* ------------------------------------------------------------------ tabla */

const EMPTY = "—";

/** Al mirar todas las sucursales juntas se suma la de cada cuenta. */
export function transactionColumns(t: Translate, withBranch = false): readonly TableColumnSpec[] {
  return [
    { id: "date", label: t("transactions.column.date") },
    ...(withBranch ? [{ id: "branch", label: t("branch.entity") }] : []),
    { id: "invoice", label: t("transactions.column.invoice") },
    { id: "client", label: t("transactions.column.client") },
    { id: "attended", label: t("transactions.column.attended") },
    { id: "status", label: t("transactions.column.status") },
    { id: "appointment", label: t("transactions.column.appointment"), hiddenByDefault: true },
    { id: "total", label: t("transactions.column.total") },
    { id: "collected", label: t("transactions.column.collected") },
    { id: "cardFee", label: t("transactions.column.cardFee"), hiddenByDefault: true },
    { id: "cardDeposit", label: t("transactions.column.cardDeposit"), hiddenByDefault: true },
    { id: "tip", label: t("transactions.column.tip"), hiddenByDefault: true },
    { id: "method", label: t("transactions.column.method") },
  ];
}

/** De quién es la cuenta. Una importada sin cliente no fue de mostrador: no se sabe de quién era. */
export const clientLabel = (account: Pick<Account, "client" | "imported">, t: Translate): string => account.client?.name ?? t(account.imported ? "transactions.imported.withoutClient" : "transactions.counterSale");

/** Lo que hay que saber de una cuenta además de su estado: se devolvió solo una parte o la tarjeta no pasó a la primera. */
export function accountFlags(account: Account, t: Translate, formatMoney: (value: number) => string): readonly string[] {
  const isPartial = account.refunded > 0 && account.collected > 0;
  return [
    ...(account.imported ? [t("transactions.imported.badge")] : []),
    ...(isPartial ? [t("transactions.flag.partialRefund", { amount: formatMoney(account.refunded) })] : []),
    ...(account.failedAttempts > 0 ? [t("transactions.flag.failedAttempts", { count: account.failedAttempts })] : []),
  ];
}

export interface TransactionCellContext {
  formatMoney: (value: number) => string;
  formatDate: (value: Date | number, options?: Intl.DateTimeFormatOptions) => string;
  /** Abre el detalle de la cuenta. */
  onOpen: (account: Account) => void;
  /** Quien ve los totales del periodo los ve también al pie; recepción no. */
  showTotals?: boolean;
  /** El nombre de la sucursal de una cuenta, para la columna de «Todas». */
  branchName?: (account: Account) => string;
}

const DAY: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short" };
const DATE_TIME: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", hour: "numeric", minute: "2-digit" };

export function transactionCells(t: Translate, { formatMoney, formatDate, onOpen, showTotals = false, branchName }: TransactionCellContext): TableColumnCells<Account> {
  /** Lo mismo que cuentan las tarjetas de arriba: lo anulado y lo importado no suman, salvo que se miren solo las importadas. */
  const totalOf = (value: (account: Account) => number) =>
    showTotals ? (rows: readonly Account[]) => formatMoney(sum(rows.filter((row) => row.status !== "void" && (!row.imported || rows.every((item) => item.imported))).map(value))) : undefined;
  const muted = <span className="text-text-muted">{EMPTY}</span>;
  return {
    date: {
      head: t("transactions.column.date"),
      cell: (row) => (
        <button type="button" onClick={() => onOpen(row)} className="whitespace-nowrap rounded-sm text-left font-semibold tabular-nums text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50" aria-label={t("transactions.openAria", { date: formatDate(new Date(row.date), row.imported?.dayOnly ? DAY : DATE_TIME) })}>
          {formatDate(new Date(row.date), row.imported?.dayOnly ? DAY : DATE_TIME)}
        </button>
      ),
    },
    branch: { head: t("branch.entity"), cell: (row) => branchName?.(row) || muted, cellClassName: "text-text-secondary" },
    invoice: { head: t("transactions.column.invoice"), cell: (row) => row.invoice ?? muted, cellClassName: "font-mono text-ui text-text-secondary" },
    client: {
      head: t("transactions.column.client"),
      cell: (row) =>
        row.client ? (
          <span className="flex flex-col">
            <span className="font-medium text-text-primary">{row.client.name}</span>
            <span className="text-ui tabular-nums text-text-muted">{maskPhone(row.client.phone)}</span>
          </span>
        ) : (
          <span className="text-text-secondary">{clientLabel(row, t)}</span>
        ),
    },
    attended: {
      head: t("transactions.column.attended"),
      cell: (row) => (
        <span className="flex flex-col">
          <span className="text-text-secondary">{row.barber ?? EMPTY}</span>
          <span className="text-ui text-text-muted">{describeLines(row, t)}</span>
        </span>
      ),
    },
    status: {
      head: t("transactions.column.status"),
      cell: (row) => (
        <span className="flex flex-col items-start gap-1">
          <AccountStatusBadge status={row.status} />
          {accountFlags(row, t, formatMoney).map((flag) => (
            <span key={flag} className="text-ui tabular-nums text-text-muted">
              {flag}
            </span>
          ))}
        </span>
      ),
    },
    appointment: { head: t("transactions.column.appointment"), cell: (row) => (row.appointmentStatus ? t(STATUS_KEYS[row.appointmentStatus]) : muted), cellClassName: "text-text-secondary" },
    total: {
      head: t("transactions.column.total"),
      headClassName: "text-right",
      cell: (row) => <span className={row.status === "void" ? "text-text-muted line-through" : "font-medium text-text-primary"}>{formatMoney(row.total)}</span>,
      cellClassName: "text-right tabular-nums",
      foot: totalOf((row) => row.total),
    },
    collected: { head: t("transactions.column.collected"), headClassName: "text-right", cell: (row) => (row.collected > 0 ? formatMoney(row.collected) : muted), cellClassName: "text-right tabular-nums text-text-secondary", foot: totalOf((row) => row.collected) },
    cardFee: { head: t("transactions.column.cardFee"), headClassName: "text-right", cell: (row) => (row.cardFee > 0 ? formatMoney(row.cardFee) : muted), cellClassName: "text-right tabular-nums text-text-secondary", foot: showTotals ? (rows) => formatMoney(sum(rows.map((row) => row.cardFee))) : undefined },
    cardDeposit: { head: t("transactions.column.cardDeposit"), headClassName: "text-right", cell: (row) => (row.cardDeposit === null ? muted : formatMoney(row.cardDeposit)), cellClassName: "text-right tabular-nums text-text-secondary", foot: showTotals ? (rows) => formatMoney(sum(rows.map((row) => row.cardDeposit ?? 0))) : undefined },
    tip: { head: t("transactions.column.tip"), headClassName: "text-right", cell: (row) => (row.tip > 0 ? formatMoney(row.tip) : muted), cellClassName: "text-right tabular-nums text-text-secondary", foot: totalOf((row) => row.tip) },
    method: { head: t("transactions.column.method"), cell: (row) => (row.method ? t(METHOD_KEYS[row.method]) : muted), cellClassName: "text-text-secondary" },
  };
}
