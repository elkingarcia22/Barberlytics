import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { HeatmapMatrix, MetricRing, useChartPalette, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { MetricRow } from "@/components/blocks";
import { EmptyState } from "@/components/feedback";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { FOLLOW_UP_ACTIONS } from "@/features/customers/engine";
import { useMoney } from "@/features/calendar/calendarFormat";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import type { ResultCase } from "./followUpTypes";
import { followUpMetricsOf, whatWorksOf, type WorkGroup, type WorkAction } from "./whatWorksModel";
import { InfoCard } from "@/components/layout";
import { ChannelReturns, OwnerReturns, RETURN_CHARTS_GRID } from "./FollowUpReturnCharts";

const BASELINE = "baseline";

export interface FollowUpMetricsProps {
  cases: readonly ResultCase[];
  nameOf: (barberId: string | null) => string | null;
}

/**
 * La pestaña «Métricas» de Seguimiento, como la de la ficha del cliente: arriba las cifras que dicen si el
 * seguimiento sirve (cuántos se contactaron, cuántos volvieron, contra los que no recibieron mensaje y lo que dejaron);
 * debajo, «Qué funciona» como tabla cruzada de motivo por acción, y por qué canal y con quién vuelven más.
 */
export function FollowUpMetrics({ cases, nameOf }: FollowUpMetricsProps) {
  const t = useAppT();
  const metrics = followUpMetricsOf(cases);
  if (metrics.closed === 0 && metrics.contacted === 0) {
    return <EmptyState icon="chart" title={t("book.fu.panel.metrics")} description={t("book.fu.metrics.empty")} />;
  }
  const groups = whatWorksOf(cases);
  return (
    <div className="mb-section flex flex-col gap-section" data-testid="follow-up-metrics">
      <MetricsKpis metrics={metrics} />
      {groups.length > 0 && (
        <InfoCard accent title={t("book.works.title")} description={t("book.works.hint")} testId="what-works">
          <WorksMatrix groups={groups} />
        </InfoCard>
      )}
      <div className={RETURN_CHARTS_GRID}>
        <ChannelReturns rows={metrics.byChannel} />
        <OwnerReturns rows={metrics.byOwner} nameOf={nameOf} />
      </div>
    </div>
  );
}

/** Las cuatro cifras de arriba, con la misma tarjeta que las de la ficha. Sin `metrics` aún no llegan. */
export function MetricsKpis({ metrics }: { metrics: ReturnType<typeof followUpMetricsOf> | null }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const palette = useChartPalette();
  const { showMoney } = useCustomerPermissions();
  const baseline = metrics?.baseline ?? null;
  const rate = metrics?.rate ?? 0;
  const closed = metrics?.closed ?? 0;
  const lift = baseline ? rate - baseline.rate : null;
  return (
    <MetricRow
      label={t("book.fu.panel.metrics")}
      loading={!metrics}
      testId={metrics ? "follow-up-metrics-kpis" : undefined}
      items={[
        { label: t("book.fu.metrics.contacted"), value: formatNumber(metrics?.contacted ?? 0), caption: t("book.fu.metrics.contactedCaption", { waiting: formatNumber(metrics?.waiting ?? 0) }), icon: "send" },
        {
          label: t("book.fu.metrics.returned"),
          value: closed === 0 ? "—" : `${formatNumber(rate)} %`,
          caption: t("book.fu.metrics.returnedCaption", { returned: formatNumber(metrics?.returned ?? 0), closed: formatNumber(closed) }),
          icon: "refresh",
          chart: closed === 0 ? undefined : <MetricRing value={rate} color={palette.brand} ariaLabel={`${t("book.fu.metrics.returned")}: ${rate} %`} />,
        },
        {
          label: t("book.fu.metrics.lift"),
          value: lift === null ? "—" : t("book.ret.pulse.delta", { value: `${lift > 0 ? "+" : ""}${formatNumber(lift)}` }),
          caption: baseline ? t("book.fu.metrics.liftCaption", { rate: formatNumber(baseline.rate), closed: formatNumber(baseline.closed) }) : t("book.fu.metrics.liftNone"),
          tone: lift === null || lift === 0 ? "neutral" : lift > 0 ? "positive" : "negative",
          icon: "analytics",
        },
        (metrics ? metrics.revenue !== null : showMoney) && { label: t("book.fu.metrics.money"), value: formatMoney(metrics?.revenue ?? 0), caption: t("book.fu.metrics.moneyCaption"), icon: "award" },
      ]}
    />
  );
}

/**
 * «Qué funciona» como tabla cruzada: una fila por motivo (con lo que conviene debajo) y siempre las mismas columnas,
 * una por acción que se haya probado y la de sin mensaje. Una celda vacía es «no se probó»; el color dice cuánto volvió.
 */
function WorksMatrix({ groups }: { groups: readonly WorkGroup[] }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const used = new Set(groups.flatMap((group) => group.rows.map((row) => row.action)));
  const actions = FOLLOW_UP_ACTIONS.filter((action) => used.has(action));
  const hasBaseline = groups.some((group) => group.baseline !== null);
  const columns: HeatmapColumn[] = [...actions.map((action) => ({ id: action, label: t(FOLLOW_UP_ACTION_KEYS[action]) })), ...(hasBaseline ? [{ id: BASELINE, label: t("book.works.baseline") }] : [])];
  const actionName = (action: WorkAction) => t(FOLLOW_UP_ACTION_KEYS[action]).toLocaleLowerCase();

  const rows: HeatmapRow[] = groups.map((group) => {
    const reason = t(REASON_KEYS[group.reason]);
    // Corto, para que quepa bajo el motivo: la mejor acción, o que aún faltan casos para decirlo.
    const advice = group.advice ? t("book.fu.metrics.best", { action: actionName(group.advice.best.action) }) : t("book.fu.metrics.few");
    const values: Record<string, number | null> = Object.fromEntries(columns.map((column) => [column.id, null]));
    const hints: Record<string, string> = {};
    for (const row of group.rows) {
      values[row.action] = row.rate;
      hints[row.action] = [t("book.works.count", { returned: formatNumber(row.returned), closed: formatNumber(row.closed) }), row.revenue ? t("book.works.money", { amount: formatMoney(row.revenue) }) : null].filter(Boolean).join(" · ");
    }
    if (group.baseline) {
      values[BASELINE] = group.baseline.rate;
      hints[BASELINE] = t("book.works.baselineCount", { closed: formatNumber(group.baseline.closed) });
    }
    return { id: group.reason, label: reason, caption: advice, values, hints, total: group.rows.reduce((sum, row) => sum + row.closed, 0) };
  });

  return <HeatmapMatrix columns={columns} rows={rows} rowHeaderLabel={t("book.fu.metrics.matrixRow")} caption={t("book.fu.metrics.matrixCaption")} totalColumn={{ label: t("book.fu.metrics.matrixTotal"), tone: "plain", formatValue: (value) => formatNumber(value) }} formatValue={(value) => `${formatNumber(Math.round(value))} %`} />;
}
