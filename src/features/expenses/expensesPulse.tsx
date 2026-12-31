import type { AppMessageKey } from "@/app/i18n/types";
import type { MetricRowItem } from "@/components/blocks";
import { MetricRing } from "@/components/charts";
import type { KindFilter } from "./expensesHome";
import type { ExpensesSummary } from "./expensesUtils";

type Translate = (key: AppMessageKey, params?: Readonly<Record<string, string | number>>) => string;

/** El resumen del mes mientras llega: los mismos títulos, sin cifras. */
export const pulseSlots = (t: Translate): MetricRowItem[] => [
  { label: t("expenses.summary.monthTotal"), icon: "chart", tone: "brand" },
  { label: t("expenses.summary.fixed"), icon: "calendar", tone: "warning" },
  { label: t("expenses.summary.variable"), icon: "file", tone: "positive" },
];

export interface PulseContext {
  formatMoney: (value: number) => string;
  formatPercent: (value: number) => string;
  /** Abre el gasto que más pesa. Sin él, la cifra no se toca. */
  onOpen?: (expenseId: string) => void;
}

/**
 * Las tres cifras de Gastos, según lo que se mira: todo, lo que cuesta el mes y su reparto; solo fijos, cuánto son al
 * mes, al año y cuál pesa más; solo variables, el total, el promedio y el mayor.
 */
export function pulseItems(t: Translate, kind: KindFilter, summary: ExpensesSummary, { formatMoney, formatPercent, onOpen }: PulseContext): MetricRowItem[] {
  const biggestItem = (biggest: ExpensesSummary["biggestFixed"], hint: AppMessageKey): MetricRowItem => ({
    label: t("expenses.summary.biggest"),
    value: biggest ? formatMoney(biggest.amount) : "—",
    caption: biggest?.name ?? t("expenses.summary.biggestNone"),
    hint: t(hint),
    tone: "warning",
    icon: "award",
    onOpen: biggest && onOpen ? () => onOpen(biggest.id) : undefined,
  });

  if (kind === "fixed")
    return [
      { label: t("expenses.summary.monthly"), value: formatMoney(summary.fixedMonthly), caption: t("expenses.summary.count", { count: summary.fixedCount }), hint: t("expenses.summary.fixedHint"), tone: "brand", icon: "calendar" },
      { label: t("expenses.summary.yearly"), value: formatMoney(summary.fixedYearly), caption: t("expenses.summary.yearlyCaption"), hint: t("expenses.summary.yearlyHint"), tone: "positive", icon: "chart" },
      biggestItem(summary.biggestFixed, "expenses.summary.biggestFixedHint"),
    ];
  if (kind === "variable")
    return [
      { label: t("expenses.summary.variable"), value: formatMoney(summary.variableThisMonth), caption: t("expenses.summary.variableCaption", { amount: formatMoney(summary.variableLastMonth) }), hint: t("expenses.summary.variableHint"), tone: "brand", icon: "file" },
      { label: t("expenses.summary.average"), value: formatMoney(summary.variableAverage), caption: t("expenses.summary.count", { count: summary.variableThisMonthCount }), hint: t("expenses.summary.averageHint"), tone: "positive", icon: "analytics" },
      biggestItem(summary.biggestVariable, "expenses.summary.biggestVariableHint"),
    ];
  return [
    { label: t("expenses.summary.monthTotal"), value: formatMoney(summary.monthTotal), caption: t("expenses.summary.monthTotalCaption", { share: formatPercent(summary.fixedShare) }), hint: t("expenses.summary.monthTotalHint"), tone: "brand", icon: "chart", chart: <MetricRing value={summary.fixedShare} ariaLabel={`${t("expenses.summary.monthTotal")}: ${formatPercent(summary.fixedShare)}`} /> },
    { label: t("expenses.summary.fixed"), value: formatMoney(summary.fixedMonthly), caption: t("expenses.summary.fixedCaption", { yearly: formatMoney(summary.fixedYearly), count: summary.fixedCount }), hint: t("expenses.summary.fixedHint"), tone: "warning", icon: "calendar" },
    { label: t("expenses.summary.variable"), value: formatMoney(summary.variableThisMonth), caption: t("expenses.summary.variableCaption", { amount: formatMoney(summary.variableLastMonth) }), hint: t("expenses.summary.variableHint"), tone: "positive", icon: "file" },
  ];
}
