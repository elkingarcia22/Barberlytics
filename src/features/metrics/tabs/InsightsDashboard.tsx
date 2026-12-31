import * as React from "react";
import { ClipperIcon } from "@/components/ai-interaction";
import type { GlyphIcon } from "@/icons/glyphs";
import { TrendingUp } from "@/icons/glyphs/TrendingUp";
import { UserMinus } from "@/icons/glyphs/UserMinus";
import { Users } from "@/icons/glyphs/Users";
import { UserX } from "@/icons/glyphs/UserX";
import { Wrench } from "@/icons/glyphs/Wrench";
import { useNavigate } from "react-router";
import { HeatmapChart, HeatmapMatrix, MetricCard, MetricDial, PanelHeading, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { AIInsightCard } from "@/components/ai";
import { AttentionCenter } from "@/components/feedback";
import { Card } from "@/components/ui/card";
import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import type { AppMessageKey } from "@/app/i18n/types";
import { useMetricsFormatters } from "../metricsFormat";
import type { MetricsInsights, SuggestionCategory, SuggestionGroup } from "../types";

const GROUPS: readonly { id: SuggestionGroup; labelKey: AppMessageKey; icon: GlyphIcon }[] = [
  { id: "clients", labelKey: "metrics.insights.group.clients", icon: Users },
  { id: "growth", labelKey: "metrics.insights.group.growth", icon: TrendingUp },
  { id: "operations", labelKey: "metrics.insights.group.operations", icon: Wrench },
];

const CATEGORY_KEYS: Readonly<Record<SuggestionCategory, AppMessageKey>> = {
  retention: "metrics.insights.category.retention",
  capacity: "metrics.insights.category.capacity",
  revenue: "metrics.insights.category.revenue",
  marketing: "metrics.insights.category.marketing",
};

/**
 * Cada riesgo abre esa misma lista en Clientes 2: las cifras salen de su motor (etapa, ritmo y condición), así que la
 * lista que se abre es exactamente la que se contó.
 */
const RISK_LINKS: Readonly<Record<"churned" | "atRisk" | "overdue", string>> = {
  churned: "/clientes?condicion=lost",
  atRisk: "/clientes?condicion=slipping",
  overdue: "/clientes?condicion=late",
};

/** A dónde lleva cada sugerencia; las que no tienen pantalla todavía (una campaña) no muestran botón. */
const SUGGESTION_LINKS: Readonly<Record<string, string | undefined>> = {
  "never-booked": "/clientes?etapa=none",
  overdue: "/clientes/seguimiento?vista=por-hacer",
  "peak-hour": "/calendario",
  cancellations: "/configuracion/centro-notificaciones",
};

const RISKS: readonly { id: "churned" | "atRisk" | "overdue"; labelKey: AppMessageKey; hintKey: AppMessageKey; icon: GlyphIcon; tone: "negative" | "brand" }[] = [
  { id: "churned", labelKey: "metrics.insights.churned", hintKey: "metrics.insights.churnedHint", icon: UserX, tone: "negative" },
  { id: "atRisk", labelKey: "metrics.insights.atRisk", hintKey: "metrics.insights.atRiskHint", icon: UserMinus, tone: "negative" },
  { id: "overdue", labelKey: "metrics.insights.overdue", hintKey: "metrics.insights.overdueHint", icon: Users, tone: "brand" },
];

/** En el teléfono la ocupación va con los días arriba y una hora por renglón: con las horas arriba había que deslizarla. */
const HOUR_ROW_HEIGHT = 32;
const shortDay = (day: string): string => day.slice(0, 3);

/**
 * IA: un diagnóstico de los últimos tres meses. La salud del negocio en un
 * medidor con sus cuatro lecturas, los clientes en riesgo como avisos que
 * abren la lista, la ocupación por día y hora en la matriz del sistema y las
 * sugerencias agrupadas, cada una con su evidencia y su acción.
 */
export function InsightsDashboard({ data }: { data: MetricsInsights }) {
  const t = useAppT();
  const format = useMetricsFormatters();
  const navigate = useNavigate();
  const compact = useCompactViewport();

  const columns: HeatmapColumn[] = React.useMemo(
    () => data.capacity.hours.map((hour) => ({ id: String(hour), label: `${String(hour).padStart(2, "0")}:00` })),
    [data.capacity.hours]
  );
  const rows: HeatmapRow[] = React.useMemo(
    () =>
      data.capacity.rows.map((row) => ({
        id: String(row.day),
        label: t(`metrics.weekday.${row.day}` as AppMessageKey),
        values: Object.fromEntries(row.values.map((value, index) => [String(data.capacity.hours[index]), value])),
      })),
    [data.capacity, t]
  );

  return (
    <div className="flex flex-col space-y-section">
      <div className="grid grid-cols-2 gap-stack max-lg:gap-3 xl:grid-cols-4">
        <MetricCard
          className="col-span-2"
          label={t("metrics.insights.health")}
          value={`${data.health.score}`}
          caption={t("metrics.insights.healthCaption")}
          hint={t("metrics.insights.healthHint")}
          tone={data.health.score >= 50 ? "brand" : "negative"}
          icon="dashboard"
          chart={<MetricDial value={data.health.score} ariaLabel={`${data.health.score} / 100`} />}
        />
        <MetricCard half label={t("metrics.insights.completion")} value={format.percent(data.health.completionRate)} tone={data.health.completionRate >= 70 ? "brand" : "negative"} icon="check" />
        <MetricCard half label={t("metrics.insights.retention")} value={format.percent(data.health.retentionRate)} tone="brand" icon="refresh" />
        <MetricCard half label={t("metrics.insights.noShow")} value={format.percent(data.health.noShowRate)} tone={data.health.noShowRate > 3 ? "negative" : "brand"} icon="warning" />
        <MetricCard half label={t("metrics.insights.ticket")} value={format.money(data.health.avgTicket)} tone="brand" icon="analytics" />
      </div>

      <AttentionCenter
        label={t("metrics.insights.risksAria")}
        calmTitle={t("metrics.insights.risksCalm")}
        calmDetail={t("metrics.insights.risksCalmDetail")}
        topics={RISKS.map((risk) => ({
          id: risk.id,
          icon: risk.icon,
          label: t(risk.labelKey),
          hint: t(risk.hintKey),
          count: data.risks[risk.id],
          tone: risk.tone,
          // Los clientes de cada riesgo se atienden en Clientes, con la lista ya filtrada.
          onOpen: () => navigate(RISK_LINKS[risk.id]),
        }))}
        data-testid="insights-attention"
      />

      {compact ? (
        <HeatmapChart
          title={t("metrics.insights.capacity")}
          description={t("metrics.insights.capacityHint")}
          xLabels={rows.map((row) => shortDay(row.label))}
          yLabels={columns.map((column) => column.label).reverse()}
          data={rows.flatMap((row) => columns.flatMap((column) => (row.values[column.id] == null ? [] : [{ x: shortDay(row.label), y: column.label, value: row.values[column.id]! }])))}
          seriesName={t("metrics.insights.capacitySeries")}
          min={0}
          max={100}
          height={columns.length * HOUR_ROW_HEIGHT}
        />
      ) : (
        <Card className="flex flex-col gap-stack p-card">
          <PanelHeading title={t("metrics.insights.capacity")} description={t("metrics.insights.capacityHint")} />
          <HeatmapMatrix rowHeaderLabel={t("metrics.insights.capacityDay")} columns={columns} rows={rows} legend />
        </Card>
      )}

      <section aria-labelledby="metrics-suggestions" className="flex flex-col gap-stack">
        <div className="flex flex-wrap items-center gap-inline">
          <ClipperIcon className="size-4 text-primary" aria-hidden />
          <h2 id="metrics-suggestions" className="text-base font-semibold text-text-primary">
            {t("metrics.insights.suggestions")}
          </h2>
          <p className="basis-full text-sm text-text-secondary lg:line-clamp-1">{t("metrics.insights.suggestionsHint")}</p>
        </div>
        {GROUPS.map((group) => {
          const items = data.suggestions.filter((item) => item.group === group.id);
          if (items.length === 0) return null;
          const Icon = group.icon;
          return (
            <div key={group.id} className="flex flex-col gap-stack">
              <h3 className="flex items-center gap-inline text-xs font-bold uppercase tracking-wider text-text-secondary">
                <Icon className="size-3.5" aria-hidden />
                {t(group.labelKey)}
                <span className="ml-auto tabular-nums text-text-muted">{items.length}</span>
              </h3>
              <div className="grid gap-stack lg:grid-cols-2">
                {items.map((item) => (
                  <AIInsightCard
                    key={item.id}
                    type={item.type}
                    title={item.title}
                    description={item.description}
                    evidence={item.evidence}
                    category={t(CATEGORY_KEYS[item.category])}
                    // Son reglas sobre tus datos, no un modelo: sin confianza inventada. El botón solo
                    // aparece si lleva a la pantalla donde se hace eso.
                    confidence={null}
                    actionLabel={SUGGESTION_LINKS[item.id] ? item.action : undefined}
                    onAction={SUGGESTION_LINKS[item.id] ? () => navigate(SUGGESTION_LINKS[item.id]!) : undefined}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
