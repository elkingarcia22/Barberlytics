import * as React from "react";
import { Navigate, useSearchParams } from "react-router";
import { Info } from "@/icons/glyphs/Info";
import { useAppT } from "@/app/i18n";
import { cn } from "@/lib/utils";
import { useCompactViewport } from "@/lib/viewport";
import { FilterField, FilterSheetRow } from "../FilterSheetRow";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { EmptyState, LoadingRegion, SkeletonCards, SkeletonList, SkeletonMetricRow, SkeletonTable } from "@/components/feedback";
import { DateRangePicker } from "@/components/date";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Card } from "@/components/ui/card";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { branchName } from "@/features/customers/customersUtils";
import { DEFAULT_RETENTION_MONTHS, RETENTION_MONTHS, type RetentionMonths } from "@/features/customers/engine/retention";
import { Customers2Shell, METRICS_SECTION_PARAM } from "../Customers2Shell";
import { FollowUpMetricsBoard } from "../FollowUpMetricsBoard";
import type { BookRow } from "../types";
import { ClientelaSection, ClientelaSkeleton } from "./ClientelaSection";
import { MetricsMenu } from "./MetricsMenu";
import { METRICS_SECTIONS, type MetricsSectionId } from "./metricsSections";
import { useBookQuery, useRetentionQuery } from "../queries";
import type { RetentionReport } from "../retentionTypes";
import { BarberSection } from "./BarberSection";
import { BookPulse } from "./BookPulse";
import { CohortSection } from "./CohortSection";
import { RetentionAdvice } from "./RetentionAdvice";
import { RetentionPanels, type RetentionPanel } from "./RetentionPanels";
import { COMPARE_OPTIONS, COMPARE_PARAM, SCOPE_PARAM, parseCompare, parseScope, type CompareWith, type RetentionScopeParams } from "./retentionModel";
import { DashboardSection } from "@/components/blocks";
import { type Drill } from "./retentionFormat";
import { StageLoop } from "./StageLoop";
import { MetricsAppliedFilters, MetricsFilterFields, MetricsFiltersControls, type OnMetricsFilter } from "./MetricsFiltersBar";
import { METRICS_FILTER_PARAM, parseMetricsFilters, serverFiltersOf, type MetricsFilterKey, type MetricsFilters } from "./metricsFilters";
import { MetricsFilterCard, MetricsFilterCardLoading } from "./MetricsFilterCard";

const ALL = "all";
const COMPARE_KEYS = { month: "book.ret.scope.compare.month", quarter: "book.ret.scope.compare.quarter", period: "book.ret.scope.compare.period" } as const;
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const RULE_KEYS = ["book.ret.rules.book", "book.ret.rules.value", "book.ret.rules.cohorts", "book.ret.rules.mature", "book.ret.rules.funnel", "book.ret.rules.barbers"] as const;

/**
 * Métricas de Clientes (desde el 2026-12-08 junta lo que era Retención), solo dueño y administrador. Sus vistas, en
 * `?seccion=`: «Clientela» (cómo es la clientela entera, al estilo de las Métricas de la ficha), lo de Retención
 * —«Hoy» (qué toca y la clientela hoy), «Los nuevos» (cohortes), «El camino» (etapas) y «Por barbero» (la cartera)— y
 * «Seguimiento» (si el seguimiento la trae de vuelta). Las vistas de clientela y retención comparten la sede y el
 * periodo de arriba y el drawer de personas; Seguimiento lleva sus propios filtros, los mismos de su tabla de
 * Resultados (docs/CLIENTES_REDISENO.md §4.3).
 */
type DashboardSectionId = Exclude<MetricsSectionId, "seguimiento">;
const DEFAULT_SECTION: MetricsSectionId = "clientela";

/** `fixed`: la pestaña «Por barbero» (`/clientes/barberos`) muestra solo esa vista, sin el menú de Métricas. */
export function RetentionPage({ fixed }: { fixed?: MetricsSectionId } = {}) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const compact = useCompactViewport();
  const [params, setParams] = useSearchParams();
  const update = (changes: Readonly<Record<string, string | null>>) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        for (const [key, value] of Object.entries(changes)) {
          if (value === null) next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true }
    );
  const requested = params.get(METRICS_SECTION_PARAM);
  const section: MetricsSectionId = fixed ?? ((METRICS_SECTIONS as readonly string[]).includes(requested ?? "") ? (requested as MetricsSectionId) : DEFAULT_SECTION);
  // «Por barbero» vive en su pestaña: un enlace viejo a `?seccion=barberos` lleva allá con el resto de sus filtros.
  if (!fixed && requested === "barberos") {
    const kept = new URLSearchParams(params);
    kept.delete(METRICS_SECTION_PARAM);
    return <Navigate to={`/clientes/barberos${kept.size > 0 ? `?${kept.toString()}` : ""}`} replace />;
  }
  const menu = fixed ? undefined : <MetricsMenu section={section} onSelect={(next) => update({ [METRICS_SECTION_PARAM]: next === DEFAULT_SECTION ? null : next })} />;
  // El seguimiento lo ve quien gestiona; la clientela y la retención, además, solo quien ve el dinero.
  const allowed = perms.scope === "all" && (section === "seguimiento" || perms.showMoney);
  return (
    <Customers2Shell
      tab={fixed === "barberos" ? "barbers" : "metrics"}
      description={fixed === "barberos" ? t("book.ret.barbers.sectionHint") : t("book.met.description")}
      forbidden={perms.scope !== "all" ? t("book.ret.forbidden") : undefined}
    >
      {/* La vista se elige en la tarjeta de filtros; en pantalla chica comparte fila con el botón «Filtros». */}
      <div className="min-w-0" data-testid="metrics">
        {!allowed ? (
          <div className="flex min-w-0 flex-col gap-section">
            {compact ? menu : menu && <MetricsFilterCard menu={menu} />}
            <EmptyState icon="lock" title={t("book.ret.forbidden")} />
          </div>
        ) : section === "seguimiento" ? (
          <FollowUpMetricsBoard menu={menu} />
        ) : (
          <RetentionView section={section} params={params} update={update} menu={menu} />
        )}
      </div>
    </Customers2Shell>
  );
}

/**
 * La dirección vieja de Retención (`/clientes/retencion`, en enlaces guardados y en «Mi cartera»): lleva a Métricas con
 * los mismos filtros y, si no decía vista, a «Hoy», que era lo que abría.
 */
/** La pestaña «Por barbero»: la cartera de cada barbero, con el mismo periodo, sede y drawers que Métricas. */
export function BarbersPage() {
  return <RetentionPage fixed="barberos" />;
}

export function RetentionRedirect() {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  if (!next.has(METRICS_SECTION_PARAM)) next.set(METRICS_SECTION_PARAM, "hoy");
  return <Navigate to={`/clientes/metricas?${next.toString()}`} replace />;
}

/** Las vistas que leen el informe de retención: la clientela y las cuatro de Retención. */
function RetentionView({ section, params, update, menu }: { menu?: React.ReactNode; section: DashboardSectionId; params: URLSearchParams; update: (changes: Readonly<Record<string, string | null>>) => void }) {
  const scope = parseScope(params);
  // «Por barbero» lee la cartera entera de cada uno: allí no hay filtros de clientela.
  const filters = parseMetricsFilters(params);
  const serverFilters = section === "barberos" ? undefined : serverFiltersOf(filters, section);
  const query = useRetentionQuery({ ...scope, filters: serverFilters }, true);
  const onFilter: OnMetricsFilter = (changes) =>
    update(Object.fromEntries(Object.entries(changes).map(([key, value]) => [METRICS_FILTER_PARAM[key as MetricsFilterKey], value ?? null])));
  const book = useBookQuery();
  return (
    <QueryBoundary
      query={query}
      loading={<RetentionLoading section={section} menu={menu} />}
    >
      {(data) => (
        <RetentionHome
          report={data}
          rows={book.data?.items ?? EMPTY_ROWS}
          rowsPending={book.isPending}
          scope={scope}
          section={section}
          filters={filters}
          onFilter={onFilter}
          compare={parseCompare(params)}
          onCompare={(compare) => update({ [COMPARE_PARAM]: compare === "month" ? null : compare })}
          refreshing={query.isFetching}
          menu={menu}
          onClear={() => update(Object.fromEntries([...Object.values(METRICS_FILTER_PARAM), ...Object.values(SCOPE_PARAM), COMPARE_PARAM].map((key) => [key, null])))}
          onBranch={(branch) => update({ [SCOPE_PARAM.branch]: branch })}
          onMonths={(months) => update({ [SCOPE_PARAM.months]: months === DEFAULT_RETENTION_MONTHS ? null : String(months), [SCOPE_PARAM.from]: null, [SCOPE_PARAM.to]: null })}
          onRange={(from, to) => update({ [SCOPE_PARAM.from]: from, [SCOPE_PARAM.to]: to })}
        />
      )}
    </QueryBoundary>
  );
}

const EMPTY_ROWS: readonly BookRow[] = [];

/**
 * Métricas mientras llega el informe: la fila del periodo y los filtros y, debajo, la silueta de la vista elegida
 * (cifras, gráficas, la tabla de cohortes, el camino o la cartera por barbero), con el título de su sección.
 */
function RetentionLoading({ section, menu }: { section: DashboardSectionId; menu?: React.ReactNode }) {
  const t = useAppT();
  const compact = useCompactViewport();
  return (
    <div className="flex min-w-0 flex-col gap-8" data-testid="retention-loading">
      {section !== "barberos" && (compact ? menu : <MetricsFilterCardLoading menu={menu} />)}
      {section === "hoy" && (
        <>
          <LoadingRegion>
            <Card className="px-card">
              <SkeletonList rows={3} avatar={false} />
            </Card>
          </LoadingRegion>
          <DashboardSection title={t("book.ret.pulse.section")} description={t("book.ret.pulse.sectionHint")}>
            <LoadingRegion>
              <SkeletonMetricRow count={4} />
            </LoadingRegion>
          </DashboardSection>
        </>
      )}
      {section === "clientela" && <ClientelaSkeleton />}
      {section === "nuevos" && (
        <DashboardSection title={t("book.ret.cohorts.section")} description={t("book.ret.cohorts.sectionHint")}>
          <LoadingRegion>
            <SkeletonTable rows={6} columns={7} avatar={false} toolbar={false} />
          </LoadingRegion>
        </DashboardSection>
      )}
      {section === "camino" && (
        <DashboardSection title={t("book.ret.funnel.section")} description={t("book.ret.funnel.sectionHint")}>
          <LoadingRegion>
            <SkeletonCards count={4} height="h-16" className="lg:grid-cols-4" />
          </LoadingRegion>
        </DashboardSection>
      )}
      {section === "barberos" && (
        <LoadingRegion>
          <SkeletonTable rows={8} columns={6} />
        </LoadingRegion>
      )}
    </div>
  );
}

interface RetentionHomeProps {
  report: RetentionReport;
  /** La clientela de la lista, para las cifras de «Clientela». */
  rows: readonly BookRow[];
  /** La lista aún no llega: «Clientela» va en skeleton, no en cero. */
  rowsPending: boolean;
  scope: RetentionScopeParams;
  section: DashboardSectionId;
  filters: MetricsFilters;
  onFilter: OnMetricsFilter;
  /** Contra qué cierre se comparan las cifras de «La clientela hoy». */
  compare: CompareWith;
  onCompare: (compare: CompareWith) => void;
  refreshing: boolean;
  onBranch: (branch: string | null) => void;
  onMonths: (months: RetentionMonths) => void;
  /** Un rango a mano, `AAAA-MM-DD`; `null` lo quita. */
  onRange: (from: string | null, to: string | null) => void;
  /** Quita de una vez la sede, el periodo, la comparación y los filtros. */
  onClear: () => void;
  /** El selector de la vista. */
  menu?: React.ReactNode;
}

/**
 * Arriba, el periodo y la sede (valen para todas las vistas) con la fecha de corte y cómo se cuenta; debajo, la vista
 * elegida. Cada detalle se abre en el mismo drawer.
 */
function RetentionHome({ report, rows, rowsPending, scope, section, filters, onFilter, compare, onCompare, refreshing, onBranch, onMonths, onRange, onClear, menu }: RetentionHomeProps) {
  const t = useAppT();
  const compact = useCompactViewport();
  const [panel, setPanel] = React.useState<RetentionPanel>(null);
  const openDrill = React.useCallback((drill: Drill) => setPanel({ kind: "people", drill }), []);
  const openBarber = React.useCallback((id: string) => setPanel({ kind: "barber", id }), []);
  return (
    <div className={cn("flex min-w-0 flex-col gap-8", refreshing && "cursor-progress")} data-testid="retention" aria-busy={refreshing}>
      {/* En «Por barbero» no va: la sede se elige en los filtros de la tabla y el periodo es el de siempre. */}
      {section !== "barberos" && (
        <ScopeBar report={report} scope={scope} section={section} filters={filters} onFilter={onFilter} compare={compare} onCompare={onCompare} onBranch={onBranch} onMonths={onMonths} onRange={onRange} onClear={onClear} menu={menu} />
      )}
      {section !== "barberos" && <MetricsAppliedFilters report={report} filters={filters} section={section} onFilter={onFilter} />}
      {section === "clientela" && <ClientelaSection report={report} rows={rows} rowsPending={rowsPending} onOpen={openDrill} />}
      {section === "hoy" && (
        <div className="flex min-w-0 flex-col gap-8" data-testid="retention-tab-hoy">
          <RetentionAdvice report={report} onOpen={openDrill} onBarber={openBarber} />
          <DashboardSection
            title={t("book.ret.pulse.section")}
            description={t("book.ret.pulse.sectionHint")}
            // Solo cambia estas cifras, así que va con ellas; en pantalla chica está en la hoja de filtros.
            actions={!compact && <div className="w-52"><CompareSelect report={report} compare={compare} onCompare={onCompare} /></div>}
          >
            <BookPulse report={report} compare={compare} onOpen={openDrill} />
          </DashboardSection>
        </div>
      )}
      {section === "nuevos" && (
        <DashboardSection title={t("book.ret.cohorts.section")} description={t("book.ret.cohorts.sectionHint")}>
          <CohortSection report={report} onOpen={openDrill} />
        </DashboardSection>
      )}
      {section === "camino" && (
        <DashboardSection title={t("book.ret.funnel.section")} description={t("book.ret.funnel.sectionHint")}>
          <StageLoop report={report} onOpen={openDrill} />
        </DashboardSection>
      )}
      {/* Solo en su pestaña: el nombre y la explicación ya van arriba, en la pestaña y la cabecera. */}
      {section === "barberos" && <BarberSection report={report} onBarber={openBarber} />}
      <RetentionPanels panel={panel} report={report} onClose={() => setPanel(null)} />
    </div>
  );
}

/** Un día local `AAAA-MM-DD`. */
const dayKey = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const MONTH_KEYS = { 1: "book.ret.scope.m1", 2: "book.ret.scope.m2", 3: "book.ret.scope.m3", 6: "book.ret.scope.m6", 12: "book.ret.scope.m12" } as const;

/**
 * El alcance del informe: la sede; el periodo (el último mes, dos, el trimestre, seis o doce meses, o unas fechas a
 * mano). La fecha de corte y cómo se cuenta van al final. En pantalla chica suma, en «Hoy», contra qué se compara.
 */
function ScopeBar({ report, scope, section, filters, onFilter, compare, onCompare, onBranch, onMonths, onRange, onClear, menu }: Omit<RetentionHomeProps, "refreshing" | "rows" | "rowsPending">) {
  const t = useAppT();
  const branchId = React.useId();
  const compact = useCompactViewport();
  const { formatDate } = useLocale();
  const custom = scope.from !== null && scope.to !== null;
  // El rango a medio elegir (solo el inicio) se guarda aparte: el informe cambia cuando está completo.
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const shown = draft ?? (custom ? { from: new Date(`${scope.from}T12:00:00`), to: new Date(`${scope.to}T12:00:00`) } : undefined);
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraft(range);
    setDraft(null);
    onRange(range?.from ? dayKey(range.from) : null, range?.from && range.to ? dayKey(range.to) : null);
  };
  const branchField = (
    <SingleSelect
      id={branchId}
      data-testid="retention-branch"
      value={report.branch ?? ALL}
      onValueChange={(value) => onBranch(value === ALL ? null : value)}
      options={[{ value: ALL, label: t("book.ret.scope.allBranches") }, ...report.branches.map((id) => ({ value: id, label: branchName(id) }))]}
      className="min-h-10 px-3 py-1.5"
    />
  );
  // El periodo en un solo filtro: los atajos (el último mes, dos, el trimestre…) y las fechas a mano.
  const rangeField = (
    <DateRangePicker
      className="w-full min-w-0 sm:w-52 max-lg:w-full"
      placeholder={t("book.ret.scope.dates")}
      value={shown}
      onChange={pickRange}
      presets={RETENTION_MONTHS.map((value) => ({ id: String(value), label: t(MONTH_KEYS[value]) }))}
      preset={custom || draft ? null : String(scope.months)}
      onPresetChange={(id) => {
        setDraft(null);
        onMonths(Number(id) as RetentionMonths);
      }}
      presetsLabel={t("book.ret.scope.months")}
      data-testid="retention-range"
    />
  );
  if (compact) {
    const day = (value: string | null) => formatDate(new Date(`${value}T12:00:00`), DATE);
    const count = Object.values(filters).filter((value) => value !== null).length + (scope.branch ? 1 : 0) + (custom || scope.months !== DEFAULT_RETENTION_MONTHS ? 1 : 0) + (section === "hoy" && compare !== "month" ? 1 : 0);
    return (
      <FilterSheetRow
        leading={menu}
        // De qué son las cifras, sin abrir la hoja: la sede, el periodo y la fecha de corte.
        summary={[report.branch ? branchName(report.branch) : t("book.ret.scope.allBranches"), custom ? `${day(scope.from)} – ${day(scope.to)}` : t(MONTH_KEYS[scope.months]), t("book.ret.scope.asOf", { date: formatDate(new Date(report.asOf), DATE) })].join(" · ")}
        count={count}
        onClear={() => {
          setDraft(null);
          onClear();
        }}
        ariaLabel={t("book.met.filters.label")}
        testId="retention-filters"
      >
        <FilterField label={t("book.ret.scope.branch")}>{branchField}</FilterField>
        <FilterField label={t("book.ret.scope.months")}>{rangeField}</FilterField>
        {section === "hoy" && (
          <FilterField label={t("book.ret.scope.compare")}>
            <CompareSelect report={report} compare={compare} onCompare={onCompare} />
          </FilterField>
        )}
        <MetricsFilterFields report={report} filters={filters} section={section} onFilter={onFilter} />
        <FilterField label={t("book.ret.rules.title")}>
          <ScopeRules />
        </FilterField>
      </FilterSheetRow>
    );
  }
  return (
    <MetricsFilterCard menu={menu} actions={<ScopeInfo report={report} />} testId="retention-scope">
      <label htmlFor={branchId} className="sr-only">
        {t("book.ret.scope.branch")}
      </label>
      <div className="w-full min-w-0 sm:w-44">{branchField}</div>
      {rangeField}
      <MetricsFiltersControls report={report} filters={filters} section={section} onFilter={onFilter} />
    </MetricsFilterCard>
  );
}

/** Contra qué cierre se comparan las cifras de «La clientela hoy». */
function CompareSelect({ report, compare, onCompare }: Pick<RetentionHomeProps, "report" | "compare" | "onCompare">) {
  const t = useAppT();
  return (
    <SingleSelect
      data-testid="retention-compare"
      aria-label={t("book.ret.scope.compare")}
      value={compare}
      onValueChange={(value) => onCompare(value as CompareWith)}
      options={COMPARE_OPTIONS.map((value) => ({ value, label: t(COMPARE_KEYS[value], { count: report.months }) }))}
      className="min-h-10 px-3 py-1.5"
    />
  );
}

/** Cómo se cuenta cada cifra. */
function ScopeRules() {
  const t = useAppT();
  return (
    <ul className="flex list-disc flex-col gap-1.5 pl-4 text-ui text-text-secondary">
      {RULE_KEYS.map((key) => (
        <li key={key}>{t(key)}</li>
      ))}
    </ul>
  );
}

/** La fecha de corte y cómo se cuenta cada cifra, detrás de un botón al final de la barra. */
function ScopeInfo({ report }: { report: RetentionReport }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("book.ret.rules.title")} title={t("book.ret.rules.title")} data-testid="retention-rules">
          <Info />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(26rem,calc(100vw-2rem))]">
        <PopoverTitle className="text-sm font-semibold text-text-primary">{t("book.ret.rules.title")}</PopoverTitle>
        <p className="mb-2 text-ui text-text-muted">{t("book.ret.scope.asOf", { date: formatDate(new Date(report.asOf), DATE) })}</p>
        <ScopeRules />
      </PopoverContent>
    </Popover>
  );
}
