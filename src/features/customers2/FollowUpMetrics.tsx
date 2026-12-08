import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { BarList, HeatmapMatrix, MetricCard, MetricRing, useChartPalette, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { EmptyState } from "@/components/feedback";
import { FOLLOW_UP_ACTIONS } from "@/features/customers/engine";
import { useMoney } from "@/features/calendar/calendarFormat";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import type { ResultCase } from "./followUpTypes";
import { RetentionCard } from "./retention/retentionShared";
import { followUpMetricsOf, whatWorksOf, type WorkGroup, type WorkAction } from "./whatWorksModel";

const BASELINE = "baseline";
const CHANNEL_KEYS = { message: "book.fu.metrics.channel.message", call: "book.fu.metrics.channel.call" } as const;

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
  const percent = (value: number) => `${value} %`;
  return (
    <div className="mb-section flex flex-col gap-section" data-testid="follow-up-metrics">
      <MetricsKpis metrics={metrics} />
      {groups.length > 0 && (
        <RetentionCard title={t("book.works.title")} description={t("book.works.hint")} testId="what-works">
          <WorksMatrix groups={groups} />
        </RetentionCard>
      )}
      <div className="grid grid-cols-1 gap-stack lg:grid-cols-2">
        <BarList
          title={t("book.fu.metrics.byChannel")}
          description={t("book.fu.metrics.byChannelHint")}
          items={metrics.byChannel.map((row) => ({ id: row.id, label: t(CHANNEL_KEYS[row.id as keyof typeof CHANNEL_KEYS]), value: row.rate, meta: t("book.works.count", { returned: row.returned, closed: row.closed }) }))}
          formatValue={percent}
          emptyLabel={t("book.fu.metrics.empty")}
        />
        <BarList
          title={t("book.fu.metrics.byOwner")}
          description={t("book.fu.metrics.byOwnerHint")}
          items={metrics.byOwner.map((row) => ({ id: row.id, label: row.id === "desk" ? t("book.fu.assignee.desk") : (nameOf(row.id) ?? row.id), value: row.rate, meta: t("book.works.count", { returned: row.returned, closed: row.closed }) }))}
          formatValue={percent}
          limit={8}
          emptyLabel={t("book.fu.metrics.empty")}
        />
      </div>
    </div>
  );
}

/** Las cuatro cifras de arriba, con la misma tarjeta que las de la ficha. */
function MetricsKpis({ metrics }: { metrics: ReturnType<typeof followUpMetricsOf> }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const palette = useChartPalette();
  const lift = metrics.baseline ? metrics.rate - metrics.baseline.rate : null;
  return (
    <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-4" data-testid="follow-up-metrics-kpis">
      <MetricCard label={t("book.fu.metrics.contacted")} value={formatNumber(metrics.contacted)} caption={t("book.fu.metrics.contactedCaption", { waiting: formatNumber(metrics.waiting) })} icon="send" />
      <MetricCard
        label={t("book.fu.metrics.returned")}
        value={metrics.closed === 0 ? "—" : `${formatNumber(metrics.rate)} %`}
        caption={t("book.fu.metrics.returnedCaption", { returned: formatNumber(metrics.returned), closed: formatNumber(metrics.closed) })}
        icon="refresh"
        chart={metrics.closed === 0 ? undefined : <MetricRing value={metrics.rate} color={palette.brand} ariaLabel={`${t("book.fu.metrics.returned")}: ${metrics.rate} %`} />}
      />
      <MetricCard
        label={t("book.fu.metrics.lift")}
        value={lift === null ? "—" : t("book.ret.pulse.delta", { value: `${lift > 0 ? "+" : ""}${formatNumber(lift)}` })}
        caption={metrics.baseline ? t("book.fu.metrics.liftCaption", { rate: formatNumber(metrics.baseline.rate), closed: formatNumber(metrics.baseline.closed) }) : t("book.fu.metrics.liftNone")}
        tone={lift === null ? "neutral" : lift > 0 ? "positive" : lift < 0 ? "negative" : "neutral"}
        icon="analytics"
      />
      {metrics.revenue !== null && <MetricCard label={t("book.fu.metrics.money")} value={formatMoney(metrics.revenue)} caption={t("book.fu.metrics.moneyCaption")} icon="award" />}
    </div>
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
