import { CheckCircle2 } from "@/icons/glyphs/CheckCircle2";
import { Undo2 } from "@/icons/glyphs/Undo2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { EmptyState, LoadingRegion } from "@/components/feedback";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMoney } from "@/features/calendar/calendarFormat";
import { usePayableActions, usePayables, type Payable } from "./payablesQueries";
import { MetricRow } from "@/components/blocks";
import { MonthNavigator } from "./MonthNavigator";

const DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const GROUPS: readonly { status: Payable["status"]; key: AppMessageKey }[] = [
  { status: "overdue", key: "expenses.payables.overdue" },
  { status: "dueSoon", key: "expenses.payables.dueSoon" },
  { status: "upcoming", key: "expenses.payables.upcoming" },
  { status: "paid", key: "expenses.payables.paid" },
];
const BADGE: Readonly<Record<Payable["status"], "error" | "pending" | "inactive" | "completed">> = { overdue: "error", dueSoon: "pending", upcoming: "inactive", paid: "completed" };

/**
 * Por pagar: los vencimientos de los gastos fijos del mes, agrupados en vencidos, esta semana, más adelante y pagados.
 * Marcar pagado deja quién y cuándo; deshacer quita el pago. Los gastos siguen contando por mes en el estado de
 * resultados: esto es la caja.
 */
export function PayablesView({ branchId, month, ownerMemberId, onMonthChange }: { branchId: string; month: string; ownerMemberId: string | null; onMonthChange: (month: string) => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const formatMoney = useMoney();
  const compact = useCompactViewport();
  const query = usePayables(branchId, month, ownerMemberId);
  const { pay, undo } = usePayableActions();

  return (
    <div className="space-y-section" data-testid="expenses-payables">
      <MonthNavigator month={month} onMonthChange={onMonthChange} testId="payables-month" />
      <QueryBoundary query={query} loading={<PayablesSkeleton />}>
        {(data) =>
          data.items.length === 0 ? (
            <EmptyState icon="calendar" title={t("expenses.payables.emptyTitle")} description={t("expenses.payables.emptyHint")} />
          ) : (
            <>
              <MetricRow
                label={t("expenses.payables.summary")}
                items={[
                  { label: t("expenses.payables.pendingTotal"), value: formatMoney(data.totals.pending), caption: t("expenses.payables.ofTotal", { total: formatMoney(data.totals.due) }), tone: "warning", icon: "calendar" },
                  { label: t("expenses.payables.overdueTotal"), value: formatMoney(data.totals.overdue), caption: t("expenses.payables.overdueCaption"), tone: data.totals.overdue > 0 ? "negative" : "neutral", icon: "warning" },
                  { label: t("expenses.payables.paidTotal"), value: formatMoney(data.totals.paid), caption: t("expenses.payables.paidCaption"), tone: "positive", icon: "check" },
                ]}
              />
              {GROUPS.map(({ status, key }) => {
                const items = data.items.filter((item) => item.status === status);
                if (items.length === 0) return null;
                return (
                  <section key={status} aria-label={t(key)} className="space-y-2" data-testid={`payables-${status}`}>
                    <Text variant="label">
                      {t(key)} · {items.length}
                    </Text>
                    <ul className="divide-y divide-border/60 rounded-2xl border border-border/60 bg-surface">
                      {items.map((item) => (
                        <li key={`${item.expenseId}-${item.dueDate}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                          <span className="flex min-w-0 flex-1 flex-col max-lg:basis-40">
                            <span className="truncate font-medium text-text-primary max-lg:whitespace-normal">{item.name}</span>
                            <span className="text-xs text-text-muted">
                              {[formatDate(new Date(`${item.dueDate}T12:00:00`), DAY), item.supplier, item.payment ? t("expenses.payables.paidBy", { name: item.payment.by }) : null].filter(Boolean).join(" · ")}
                            </span>
                          </span>
                          <span className="font-semibold tabular-nums">{formatMoney(item.amount)}</span>
                          {/* En pantalla chica el estado ya lo dice el título del grupo: el sitio es para el nombre y el botón. */}
                          {!compact && <StatusBadge status={BADGE[status]} label={t(key)} />}
                          {item.payment ? (
                            <Button size="xs" variant="ghost" className="max-lg:h-11 max-lg:w-full max-lg:text-sm" disabled={undo.isPending} onClick={() => undo.mutate({ expenseId: item.expenseId, paymentId: item.payment!.id }, { onError: (error) => toast.error(describeError(error).description) })}>
                              <Undo2 /> {t("expenses.payables.undo")}
                            </Button>
                          ) : (
                            <Button size="xs" variant="outline" className="max-lg:h-11 max-lg:w-full max-lg:text-sm" disabled={pay.isPending} onClick={() => pay.mutate({ expenseId: item.expenseId, dueDate: item.dueDate }, { onSuccess: () => toast.success(t("expenses.payables.done", { name: item.name })), onError: (error) => toast.error(describeError(error).description) })} data-testid="payable-pay">
                              <CheckCircle2 /> {t("expenses.payables.markPaid")}
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </>
          )
        }
      </QueryBoundary>
    </div>
  );
}

const PAYABLE_ROWS = [0, 1, 2, 3];

/** Lo por pagar mientras llega: las tres cifras con su título y un grupo de pagos con nombre, fecha, monto, estado y botón. */
function PayablesSkeleton() {
  const t = useAppT();
  return (
    <div className="flex flex-col gap-section">
      <MetricRow
        loading
        label={t("expenses.payables.summary")}
        items={[
          { label: t("expenses.payables.pendingTotal"), tone: "warning", icon: "calendar" },
          { label: t("expenses.payables.overdueTotal"), tone: "neutral", icon: "warning" },
          { label: t("expenses.payables.paidTotal"), tone: "positive", icon: "check" },
        ]}
      />
      <LoadingRegion label={t("expenses.payables.summary")} className="flex flex-col gap-2" data-testid="payables-loading">
        <Skeleton className="h-3.5 w-28" />
        <div className="divide-y divide-border/60 rounded-2xl border border-border/60 bg-surface">
          {PAYABLE_ROWS.map((row) => (
            <div key={row} className="flex items-center gap-4 px-4 py-3">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Skeleton className={row % 2 ? "h-3.5 w-32" : "h-3.5 w-44"} />
                <Skeleton className="h-3 w-56 max-w-full" />
              </div>
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-7 w-28 rounded-md" />
            </div>
          ))}
        </div>
      </LoadingRegion>
    </div>
  );
}
