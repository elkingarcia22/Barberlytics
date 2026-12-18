import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { Progress } from "@/components/ui/progress";
import { useMoney } from "@/features/calendar/calendarFormat";
import { PHASE_KEYS, PHASE_VARIANT, pct } from "./campaignsModel";
import { RESULT_WINDOW_DAYS, type Campaign } from "./campaigns";
import { StatusBadge } from "@/components/data-display";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/** La línea bajo el estado: cuándo sale, en qué día de su ventana va o cuándo cerró. */
export function usePhaseDetail(): (item: Campaign) => string {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (item) => {
    const day = formatDate(new Date(item.sendAt), SHORT);
    switch (item.phase) {
      case "scheduled":
        return t("campaigns.phaseDetail.scheduled", { date: day });
      case "running":
        return t("campaigns.phaseDetail.running", { day: item.windowDay, total: RESULT_WINDOW_DAYS });
      case "finished":
        return t("campaigns.phaseDetail.finished", { date: day });
      case "cancelled":
        return t("campaigns.phaseDetail.cancelled", { date: day });
    }
  };
}

/** Las columnas de la tabla de campañas: la campaña, su estado, lo enviado, quién reservó, lo cobrado y el retorno. */
export function useCampaignsTable({ onOpen }: { onOpen: (item: Campaign) => void }): { columns: TableColumnSpec[]; cells: TableColumnCells<Campaign> } {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const phaseDetail = usePhaseDetail();
  const dash = <span className="text-text-muted">—</span>;
  const launched = (item: Campaign) => item.phase === "running" || item.phase === "finished";

  const columns: TableColumnSpec[] = [
    { id: "campaign", label: t("campaigns.column.campaign") },
    { id: "phase", label: t("campaigns.column.phase") },
    { id: "sent", label: t("campaigns.column.sent") },
    { id: "booked", label: t("campaigns.column.booked") },
    { id: "revenue", label: t("campaigns.column.revenue") },
    { id: "roi", label: t("campaigns.column.roi") },
  ];

  const cells: TableColumnCells<Campaign> = {
    campaign: {
      head: t("campaigns.column.campaign"),
      cell: (item) => (
        <span className="flex min-w-0 flex-col">
          <button type="button" onClick={() => onOpen(item)} className="truncate text-left font-semibold text-text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50" data-testid="campaign-open">
            {item.name}
          </button>
          <span className="truncate text-xs text-text-muted">
            {[t("campaigns.row.people", { count: formatNumber(item.recipients) }), item.couponCode ? t("campaigns.row.coupon", { code: item.couponCode }) : null].filter(Boolean).join(" · ")}
          </span>
        </span>
      ),
    },
    phase: {
      head: t("campaigns.column.phase"),
      cell: (item) => (
        <span className="flex w-36 flex-col items-start gap-1">
          <StatusBadge vocabulary={PHASE_VARIANT} status={item.phase} label={t(PHASE_KEYS[item.phase])} />
          <span className="text-xs text-text-muted">{phaseDetail(item)}</span>
          {item.phase === "running" && <Progress value={(item.windowDay / RESULT_WINDOW_DAYS) * 100} className="h-1 w-full" aria-label={phaseDetail(item)} />}
        </span>
      ),
    },
    sent: {
      head: t("campaigns.column.sent"),
      headClassName: "text-right",
      cellClassName: "text-right tabular-nums",
      cell: (item) =>
        item.phase === "scheduled" ? (
          <span className="text-text-muted">{t("campaigns.row.pending", { count: formatNumber(item.results.scheduled) })}</span>
        ) : (
          <span className="flex flex-col items-end">
            <span>{formatNumber(item.results.sent)}</span>
            {item.results.failed > 0 && <span className="text-xs text-text-muted">{t("campaigns.row.failed", { count: formatNumber(item.results.failed) })}</span>}
          </span>
        ),
    },
    booked: {
      head: t("campaigns.column.booked"),
      headClassName: "text-right",
      cellClassName: "text-right tabular-nums",
      cell: (item) =>
        launched(item) ? (
          <span className="flex flex-col items-end">
            <span className="font-semibold text-text-primary">{formatNumber(item.results.bookedClients)}</span>
            <span className="text-xs text-text-muted">{t("campaigns.row.rateExtra", { pct: pct(item.results.bookedClients, item.results.sent), extra: formatNumber(item.results.extraClients) })}</span>
          </span>
        ) : (
          dash
        ),
    },
    revenue: {
      head: t("campaigns.column.revenue"),
      headClassName: "text-right",
      cellClassName: "text-right tabular-nums",
      cell: (item) => (launched(item) && item.results.revenue > 0 ? formatMoney(item.results.revenue) : dash),
    },
    roi: {
      head: t("campaigns.column.roi"),
      headClassName: "text-right",
      cellClassName: "text-right tabular-nums",
      cell: (item) => (launched(item) && item.results.roi !== null && item.results.revenue > 0 ? t("campaigns.row.roi", { x: formatNumber(item.results.roi, { maximumFractionDigits: 1 }) }) : dash),
    },
  };

  return { columns, cells };
}
