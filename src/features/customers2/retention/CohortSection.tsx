import * as React from "react";
import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";
import { ChartCard, FAVORABILITY_BANDS, HeatmapExplorer, SegmentDonut, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { COHORT_RETURN_DAYS, SMALL_SAMPLE } from "@/features/customers/engine/retention";
import { SOURCE_KEYS, branchName } from "@/features/customers/customersUtils";
import type { CustomerSource } from "@/features/customers/loyalty";
import { UNKNOWN_SOURCE } from "../bookModel";
import type { RetentionReport, ReturnedToId } from "../retentionTypes";
import { COHORT_PARAM, COHORT_VIEWS, NO_BARBER, cohortGroupsOf, parseCohortView, type CohortGroup, type CohortView } from "./cohortModel";
import { CohortCards } from "./CohortCards";
import { matureOf } from "./retentionModel";
import { usePercent, type OpenDrill } from "./retentionFormat";
import { useUrlState } from "@/lib/useUrlState";
import { InfoCard } from "@/components/layout";

const MONTH: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" };
const MONTH_COMPACT: Intl.DateTimeFormatOptions = { month: "short" };
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const ACTIVE_COLUMN = "active";
/** `?forma=tendencia`: las cohortes como líneas en el tiempo en vez del mapa de calor. */
const SHAPE_PARAM = "forma";
const TREND = "tendencia";
const TREND_HEIGHT = 320;
/** En el teléfono la leyenda ocupa dos líneas: el eje le deja ese sitio. */
const TREND_LEGEND = { wide: 40, compact: 68 } as const;
/** Una cohorte madura de menos clientes que esto se lee como señal, no como conclusión. */
const SMALL_MATURE = 20;

const BAND_KEYS: Readonly<Record<string, AppMessageKey>> = {
  critical: "book.ret.cohorts.band.critical",
  low: "book.ret.cohorts.band.low",
  medium: "book.ret.cohorts.band.medium",
  good: "book.ret.cohorts.band.good",
  excellent: "book.ret.cohorts.band.excellent",
};

const VIEW_KEYS: Readonly<Record<CohortView, AppMessageKey>> = {
  month: "book.ret.cohorts.view.month",
  barber: "book.ret.cohorts.view.barber",
  branch: "book.ret.cohorts.view.branch",
  source: "book.ret.cohorts.view.source",
};

/** El nombre corto de cada vista, para el selector. */
const BY_KEYS: Readonly<Record<CohortView, AppMessageKey>> = {
  month: "book.ret.cohorts.by.month",
  barber: "book.ret.cohorts.by.barber",
  branch: "book.ret.cohorts.by.branch",
  source: "book.ret.cohorts.by.source",
};

const RETURNED_TO: readonly { id: ReturnedToId; key: AppMessageKey; color: string }[] = [
  { id: "sameRequested", key: "book.ret.returnedTo.sameRequested", color: "var(--color-brand)" },
  { id: "sameUnrequested", key: "book.ret.returnedTo.sameUnrequested", color: "color-mix(in srgb, var(--color-brand) 55%, var(--color-surface))" },
  { id: "other", key: "book.ret.returnedTo.other", color: "color-mix(in srgb, var(--color-text-muted) 60%, transparent)" },
  { id: "none", key: "book.ret.returnedTo.none", color: "var(--color-negative)" },
];

/**
 * «¿Vuelven los nuevos?»: el mapa de calor de cohortes a todo el ancho (`HeatmapExplorer`, con pantalla completa) y,
 * debajo, la cohorte madura fija y a quién volvieron. El mapa se lee por mes de primera visita y se puede ver por el
 * barbero que lo atendió primero, la sede o cómo llegó, y se filtra con la barra de Métricas; todo queda en la URL. Un «—» es
 * que nadie del grupo tuvo todavía esos días: no se juzga a nadie antes de tiempo.
 */
export function CohortSection({ report, onOpen }: { report: RetentionReport; onOpen: OpenDrill }) {
  return (
    <div className="flex min-w-0 flex-col gap-stack">
      <CohortExplorer report={report} onOpen={onOpen} />
      <ReturnedTo report={report} onOpen={onOpen} />
    </div>
  );
}

/** El nombre de cada grupo según la vista. */
function useGroupLabel(report: RetentionReport, view: CohortView): (id: string) => string {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (id) => {
    switch (view) {
      case "month":
        return formatDate(new Date(`${id}-15T12:00:00`), MONTH);
      case "barber":
        return id === NO_BARBER ? t("book.ret.cohorts.noBarber") : (report.barbers.find((barber) => barber.id === id)?.name ?? t("book.ret.cohorts.formerBarber"));
      case "branch":
        return branchName(id);
      case "source":
        return id === UNKNOWN_SOURCE ? t("customers.origin.none") : SOURCE_KEYS[id as CustomerSource] ? t(SOURCE_KEYS[id as CustomerSource]) : id;
    }
  };
}

function CohortExplorer({ report, onOpen }: { report: RetentionReport; onOpen: OpenDrill }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const [params] = useSearchParams();
  // El barbero y el origen ya los filtra el servidor, desde la barra de Métricas (`metricsFilters.ts`).
  const { view } = parseCohortView(params);
  const labelOf = useGroupLabel(report, view);
  const compact = useCompactViewport();
  const groups = React.useMemo(() => cohortGroupsOf(report, view), [report, view]);
  const bands = React.useMemo(() => FAVORABILITY_BANDS.map((band) => ({ ...band, label: t(BAND_KEYS[band.id]) })), [t]);
  const { set: setParam } = useUrlState();

  const columns: HeatmapColumn[] = [...COHORT_RETURN_DAYS.map((days) => ({ id: String(days), label: t("book.ret.cohorts.within", { days }) })), { id: ACTIVE_COLUMN, label: t("book.ret.cohorts.active") }];
  const rowOf = (group: CohortGroup): HeatmapRow => {
    const size = group.ids.length;
    const values: Record<string, number | null> = {};
    const hints: Record<string, string> = {};
    for (const window of group.windows) {
      const eligible = window.returned.length + window.missed.length;
      values[String(window.days)] = eligible === 0 ? null : Math.round((window.returned.length / eligible) * 1000) / 10;
      const pending = size - eligible;
      hints[String(window.days)] = [
        eligible > 0 ? t("book.ret.cohorts.hintReturned", { returned: formatNumber(window.returned.length), total: formatNumber(eligible) }) : null,
        pending > 0 ? t("book.ret.cohorts.drillPending", { count: pending, n: formatNumber(pending) }) : null,
      ]
        .filter(Boolean)
        .join(" ");
    }
    values[ACTIVE_COLUMN] = size === 0 ? null : Math.round((group.active.length / size) * 1000) / 10;
    hints[ACTIVE_COLUMN] = t("book.ret.cohorts.hintActive", { active: formatNumber(group.active.length), total: formatNumber(size) });
    const caption = size === 0 ? t("book.ret.cohorts.empty") : size < SMALL_SAMPLE ? t("book.ret.cohorts.few") : undefined;
    return { id: group.id, label: labelOf(group.id), caption, values, hints, total: size };
  };
  const rows = groups.map(rowOf);

  const openCell = (row: HeatmapRow, column: HeatmapColumn) => {
    const group = groups.find((item) => item.id === row.id);
    if (!group) return;
    if (column.id === ACTIVE_COLUMN) {
      const gone = group.ids.filter((id) => !group.active.includes(id));
      onOpen({ title: t("book.ret.cohorts.drillActive", { month: row.label }), groups: [{ label: t("book.ret.cohorts.active"), ids: group.active }, { label: t("book.ret.cohorts.notActive"), ids: gone }] });
      return;
    }
    const window = group.windows.find((item) => String(item.days) === column.id);
    if (!window) return;
    const pending = group.ids.length - window.returned.length - window.missed.length;
    onOpen({
      title: t("book.ret.cohorts.drill", { month: row.label, days: column.id }),
      description: pending > 0 ? t("book.ret.cohorts.drillPending", { count: pending, n: formatNumber(pending) }) : undefined,
      groups: [
        { label: t("book.ret.cohorts.returned"), ids: window.returned },
        { label: t("book.ret.cohorts.missed"), ids: window.missed },
      ],
      followUp: window.missed.length > 0 ? "noSecond" : null,
    });
  };

  const newcomers = groups.reduce((sum, group) => sum + group.ids.length, 0);
  const viewLabel = t(VIEW_KEYS[view]);
  const trend = params.get(SHAPE_PARAM) === TREND;
  const shapeToggle = (
    <SegmentedControl
      className="w-auto"
      size="sm"
      ariaLabel={t("book.ret.cohorts.shape")}
      value={trend ? TREND : "map"}
      onChange={(value) => setParam(SHAPE_PARAM, value === TREND ? TREND : null)}
      options={[
        { value: "map", label: t("book.ret.cohorts.shape.map") },
        { value: TREND, label: t("book.ret.cohorts.shape.trend") },
      ]}
    />
  );
  if (trend) return <CohortTrend report={report} toggle={shapeToggle} />;
  const actions = (
    <>
      {shapeToggle}
      <div className={compact ? "min-w-28 flex-1" : "w-44"}>
        <SingleSelect
          data-testid="cohort-view"
          value={view}
          onValueChange={(value) => setParam(COHORT_PARAM.view, value === "month" ? null : value)}
          options={COHORT_VIEWS.map((item) => ({ value: item, label: t(BY_KEYS[item]), description: t(VIEW_KEYS[item]) }))}
          className="min-h-8 px-3 py-1"
        />
      </div>
    </>
  );

  const texts = {
    title: t("book.ret.cohorts.titleBy", { view: viewLabel.toLowerCase() }),
    description: t("book.ret.cohorts.count", { count: newcomers, n: formatNumber(newcomers), groups: formatNumber(groups.length) }),
  };
  const formatValue = (value: number) => `${formatNumber(Math.round(value))} %`;
  if (compact) return <CohortCards {...texts} groupLabel={viewLabel} actions={actions} columns={columns} rows={rows} bands={bands} formatValue={formatValue} onOpen={openCell} />;

  return (
    <HeatmapExplorer
      data-testid="retention-cohorts"
      {...texts}
      actions={actions}
      columns={columns}
      rows={rows}
      bands={bands}
      rowHeaderLabel={viewLabel}
      totalColumn={{ label: t("book.ret.cohorts.newcomers"), formatValue: (value) => formatNumber(value), tone: "plain" }}
      formatValue={formatValue}
      onCellClick={openCell}
      caption={t("book.ret.cohorts.title")}
      legendDescription={t("book.ret.cohorts.description")}
    />
  );
}

/**
 * Las cohortes como tendencia (reunión con Gilbert: «un mapa de tendencia, la trayectoria»): por mes de primera visita,
 * qué parte volvió a los 30, 60 y 90 días y qué parte sigue viniendo. Va siempre por mes, con los filtros de la barra de
 * Métricas; un mes que todavía no tuvo esos días queda sin punto.
 */
function CohortTrend({ report, toggle }: { report: RetentionReport; toggle: React.ReactNode }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const compact = useCompactViewport();
  const groups = React.useMemo(() => [...cohortGroupsOf(report, "month")].sort((a, b) => a.id.localeCompare(b.id)), [report]);
  const rate = (returned: number, total: number) => (total === 0 ? null : Math.round((returned / total) * 1000) / 10);
  const series = [
    ...COHORT_RETURN_DAYS.map((days) => ({
      name: t("book.ret.cohorts.within", { days }),
      data: groups.map((group) => {
        const window = group.windows.find((item) => item.days === days);
        return window ? rate(window.returned.length, window.returned.length + window.missed.length) : null;
      }),
    })),
    { name: t("book.ret.cohorts.active"), data: groups.map((group) => rate(group.active.length, group.ids.length)) },
  ];
  const option = {
    legend: { bottom: 0 },
    grid: { left: 8, right: 16, top: 16, bottom: compact ? TREND_LEGEND.compact : TREND_LEGEND.wide, containLabel: true },
    tooltip: { trigger: "axis" as const, valueFormatter: (value: unknown) => (typeof value === "number" ? `${formatNumber(value)} %` : "—") },
    xAxis: { type: "category" as const, data: groups.map((group) => formatDate(new Date(`${group.id}-15T12:00:00`), compact ? MONTH_COMPACT : MONTH)) },
    yAxis: { type: "value" as const, min: 0, max: 100, axisLabel: { formatter: "{value} %" } },
    series: series.map((line) => ({ ...line, type: "line" as const, smooth: false, symbol: "circle", symbolSize: 6, connectNulls: false })),
  };
  const newcomers = groups.reduce((sum, group) => sum + group.ids.length, 0);
  return (
    <ChartCard
      title={t("book.ret.cohorts.trendTitle")}
      description={t("book.ret.cohorts.count", { count: newcomers, n: formatNumber(newcomers), groups: formatNumber(groups.length) })}
      actions={toggle}
      option={option}
      height={TREND_HEIGHT}
      empty={groups.length === 0}
      ariaLabel={t("book.ret.cohorts.trendTitle")}
    />
  );
}

/** La cohorte madura (primera visita hace 90–180 días): cuántos volvieron y a quién. El anillo y las barras comparten la parte destacada. */
function ReturnedTo({ report, onOpen }: { report: RetentionReport; onOpen: OpenDrill }) {
  const t = useAppT();
  const percent = usePercent();
  const { formatDate, formatNumber } = useLocale();
  const mature = matureOf(report);
  const { buckets } = report.mature;
  const [focus, setFocus] = React.useState<string | null>(null);
  const parts = RETURNED_TO.map((item) => {
    const ids = buckets[item.id];
    return { ...item, ids, label: t(item.key), share: mature.size === 0 ? 0 : Math.round((ids.length / mature.size) * 1000) / 10 };
  });
  const focused = parts.find((part) => part.id === focus);
  const openPart = (id: string) => {
    const part = parts.find((item) => item.id === id);
    if (part && part.ids.length > 0) onOpen({ title: part.label, groups: [{ label: t("book.ret.people.all"), ids: part.ids }], followUp: part.id === "none" ? "noSecond" : null });
  };
  return (
    <InfoCard accent
      title={t("book.ret.returnedTo.title")}
      description={t("book.ret.returnedTo.window", { from: formatDate(new Date(report.mature.from), DATE), to: formatDate(new Date(report.mature.to), DATE), days: report.mature.observeDays })}
      testId="retention-returned-to"
    >
      {mature.size === 0 ? (
        <p className="text-sm text-text-secondary">{t("book.ret.returnedTo.empty")}</p>
      ) : (
        <div className="grid gap-x-10 gap-y-5 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
          {/* El reparto de la cohorte; en el centro, cuántos volvieron o la parte destacada. */}
          <div className="flex flex-col items-center gap-1 md:px-4">
            <SegmentDonut segments={parts.map((part) => ({ id: part.id, value: part.ids.length, color: part.color }))} focusId={focus} onFocusChange={setFocus} onSelect={openPart}>
              <span className="text-3xl font-semibold tabular-nums text-text-primary">{percent(focused ? focused.share : mature.share)}</span>
              <span className="max-w-32 text-ui text-text-secondary">{focused ? focused.label : t("book.ret.returnedTo.headline", { returned: formatNumber(mature.returned), total: formatNumber(mature.size) })}</span>
            </SegmentDonut>
            {mature.size < SMALL_MATURE && <p className="mt-2 text-ui text-text-muted">{t("book.ret.small", { count: mature.size })}</p>}
          </div>
          {/* Una barra por destino, a escala sobre la cohorte entera: se comparan de un vistazo y cada una abre a los suyos. */}
          <ul className="flex flex-col gap-1" aria-label={t("book.ret.returnedTo.title")} data-testid="retention-returned-bars">
            {parts.map(({ ids, share, ...item }) => {
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={ids.length === 0}
                    onClick={() => openPart(item.id)}
                    onMouseEnter={() => setFocus(ids.length > 0 ? item.id : null)}
                    onMouseLeave={() => setFocus(null)}
                    onFocus={() => setFocus(item.id)}
                    onBlur={() => setFocus(null)}
                    className={cn("flex w-full flex-col gap-1.5 rounded-lg px-2 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", ids.length > 0 ? "hover:bg-surface-muted" : "opacity-50")}
                  >
                    <span className="flex w-full items-baseline gap-2">
                      <span className="min-w-0 flex-1 truncate text-text-secondary">{item.label}</span>
                      <span className="font-semibold tabular-nums text-text-primary">{formatNumber(ids.length)}</span>
                      <span className="w-12 text-right text-ui tabular-nums text-text-muted">{percent(share)}</span>
                    </span>
                    <span aria-hidden className="h-2 w-full overflow-hidden rounded-full bg-border-strong/40">
                      <span className="block h-full rounded-full" style={{ width: `${share}%`, backgroundColor: item.color }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </InfoCard>
  );
}
