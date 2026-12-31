import type { AppMessageKey } from "@/app/i18n/types";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { ExpenseGlyph, ExpenseKindBadge } from "./expensesShared";
import { monthlyEquivalent } from "./expensesUtils";
import { Badge } from "@/components/ui/badge";
import { FREQUENCY_KEYS, PAYMENT_METHOD_KEYS, categoryLabel, expenseDateOf, expenseFrequencySchema, expenseKindSchema, isEnded, type CustomCategory, type Expense, type ExpenseFrequency, type ExpenseKind } from "./types";

/** Lo que la lista de gastos sabe hacer con sus filas, sin JSX de pantalla: el filtro de la URL y las columnas. */

type Translate = (key: AppMessageKey, params?: Readonly<Record<string, string | number>>) => string;

export const ALL = "todos";
export type KindFilter = ExpenseKind | typeof ALL;

export const parseKind = (value: string | null): KindFilter => (expenseKindSchema.safeParse(value).success ? (value as ExpenseKind) : ALL);

/** La frecuencia de la URL; una que no existe no filtra. */
export const parseFrequency = (value: string | null): ExpenseFrequency | null => expenseFrequencySchema.safeParse(value).data ?? null;

/** Las frecuencias que de verdad tienen los fijos a la vista, de la más seguida a la más espaciada. */
export const frequenciesIn = (expenses: readonly Expense[]): ExpenseFrequency[] => expenseFrequencySchema.options.filter((option) => expenses.some((expense) => expense.frequency === option));

/** La categoría de la URL (de siempre o propia); la pantalla la compara con la lista. */
export const parseCategory = (value: string | null): string | null => (value && /^[\w-]{1,40}$/.test(value) ? value : null);

/** Las filas del periodo para el contador: números sin formato y la fecha en AAAA-MM-DD. */
export function expensesCsvRows(t: Translate, rows: readonly Expense[], custom: readonly CustomCategory[] = [], branchName?: (expense: Expense) => string): { header: string[]; rows: (string | number)[][] } {
  return {
    header: [...(branchName ? [t("branch.entity")] : []), t("expenses.column.date"), t("expenses.column.expense"), t("expenses.column.kind"), t("expenses.column.category"), t("expenses.column.supplier"), t("expenses.form.paymentMethod"), t("expenses.column.frequency"), t("expenses.column.amount"), t("expenses.column.monthly"), t("expenses.column.endDate"), t("expenses.form.description")],
    rows: rows.map((row) => [
      ...(branchName ? [branchName(row)] : []),
      expenseDateOf(row),
      row.name,
      t(row.kind === "fixed" ? "expenses.kind.fixed" : "expenses.kind.variable"),
      categoryLabel(t, row.categoryId, custom),
      row.supplier ?? "",
      row.paymentMethod ? t(PAYMENT_METHOD_KEYS[row.paymentMethod]) : "",
      row.frequency ? t(FREQUENCY_KEYS[row.frequency]) : "",
      row.amount,
      monthlyEquivalent(row) ?? "",
      row.endDate ?? "",
      row.description,
    ]),
  };
}

const EMPTY = "—";
const sumOf = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);

/** Al mirar todas las sucursales juntas se suma la de cada gasto. */
export function expenseColumns(t: Translate, withBranch = false): readonly TableColumnSpec[] {
  return [
    { id: "select", label: t("column.selection"), fixed: true },
    { id: "expense", label: t("expenses.column.expense") },
    ...(withBranch ? [{ id: "branch", label: t("branch.entity") }] : []),
    { id: "kind", label: t("expenses.column.kind") },
    { id: "category", label: t("expenses.column.category") },
    { id: "supplier", label: t("expenses.column.supplier"), hiddenByDefault: true },
    { id: "frequency", label: t("expenses.column.frequency") },
    { id: "amount", label: t("expenses.column.amount") },
    { id: "monthly", label: t("expenses.column.monthly") },
    { id: "date", label: t("expenses.column.date") },
  ];
}

export interface ExpenseCellContext {
  formatMoney: (value: number) => string;
  formatDate: (value: Date | number, options?: Intl.DateTimeFormatOptions) => string;
  /** Abre el detalle del gasto. */
  onOpen: (expense: Expense) => void;
  /** El día desde el que se mira: un fijo ya terminado no suma en «Por mes». */
  countsFrom?: string;
  /** Las categorías propias, para su nombre. */
  customCategories?: readonly CustomCategory[];
  /** El nombre de la sucursal de un gasto, para la columna de «Todas». */
  branchName?: (expense: Expense) => string;
}

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" };

export function expenseCells(t: Translate, { formatMoney, formatDate, onOpen, countsFrom, customCategories = [], branchName }: ExpenseCellContext): TableColumnCells<Expense> {
  const muted = <span className="text-text-muted">{EMPTY}</span>;
  return {
    expense: {
      head: t("expenses.column.expense"),
      cell: (row) => (
        <span className="flex items-center gap-3">
          <ExpenseGlyph kind={row.kind} />
          <span className="flex min-w-0 flex-col">
            <button type="button" onClick={() => onOpen(row)} className="truncate rounded-sm text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              {row.name}
            </button>
            {row.description && <span className="max-w-xs truncate text-ui text-text-muted">{row.description}</span>}
          </span>
        </span>
      ),
    },
    kind: {
      head: t("expenses.column.kind"),
      cell: (row) => (
        <span className="flex items-center gap-1.5">
          <ExpenseKindBadge kind={row.kind} />
          {isEnded(row) && <Badge variant="neutral">{t("expenses.ended")}</Badge>}
          {row.movementId && <Badge variant="neutral">{t("expenses.pettyCash")}</Badge>}
        </span>
      ),
    },
    branch: { head: t("branch.entity"), cell: (row) => branchName?.(row) || muted, cellClassName: "text-text-secondary" },
    category: { head: t("expenses.column.category"), cell: (row) => categoryLabel(t, row.categoryId, customCategories), cellClassName: "text-text-secondary" },
    supplier: { head: t("expenses.column.supplier"), cell: (row) => row.supplier || muted, cellClassName: "text-text-secondary" },
    frequency: {
      head: t("expenses.column.frequency"),
      // Un fijo dice también qué día se paga.
      cell: (row) => (row.frequency ? `${t(FREQUENCY_KEYS[row.frequency])}${row.dueDay ? ` · ${t("expenses.dueDay", { day: row.dueDay })}` : ""}` : muted),
      cellClassName: "text-text-secondary",
    },
    amount: {
      head: t("expenses.column.amount"),
      headClassName: "text-right",
      cell: (row) => formatMoney(row.amount),
      cellClassName: "text-right tabular-nums font-medium text-text-primary",
      // Una limpieza semanal y un seguro anual no se suman tal cual: el importe solo tiene total entre variables.
      foot: (rows) => (rows.length > 0 && rows.every((row) => row.kind === "variable") ? formatMoney(sumOf(rows.map((row) => row.amount))) : null),
    },
    monthly: {
      head: t("expenses.column.monthly"),
      headClassName: "text-right",
      cell: (row) => {
        const monthly = monthlyEquivalent(row);
        return monthly === null ? muted : formatMoney(monthly);
      },
      foot: (rows) => {
        const fixed = rows.filter((row) => row.kind === "fixed" && !isEnded(row, countsFrom));
        return fixed.length > 0 ? formatMoney(sumOf(fixed.map((row) => monthlyEquivalent(row) ?? 0))) : null;
      },
      cellClassName: "text-right tabular-nums text-text-secondary",
    },
    date: { head: t("expenses.column.date"), cell: (row) => formatDate(new Date(`${expenseDateOf(row)}T12:00:00`), DATE_OPTIONS), cellClassName: "whitespace-nowrap tabular-nums text-text-secondary" },
  };
}
