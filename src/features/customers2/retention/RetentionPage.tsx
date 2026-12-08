import * as React from "react";
import { Navigate, useSearchParams } from "react-router";
import { Info } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { EmptyState } from "@/components/feedback";
import { DateRangePicker } from "@/components/date";
import { ThemaTabs } from "@/components/navigation";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { branchName } from "@/features/customers/customersUtils";
import { DEFAULT_RETENTION_MONTHS, RETENTION_MONTHS, type RetentionMonths } from "@/features/customers/engine/retention";
import { Customers2Header, METRICS_SECTION_PARAM } from "../Customers2Header";
import { FollowUpMetricsBoard } from "../FollowUpMetricsBoard";
import type { BookRow } from "../types";
import { ClientelaSection } from "./ClientelaSection";
import { useBookQuery, useRetentionQuery } from "../queries";
import type { RetentionReport } from "../retentionTypes";
import { BarberSection } from "./BarberSection";
import { BookPulse } from "./BookPulse";
import { CohortSection } from "./CohortSection";
import { RetentionAdvice } from "./RetentionAdvice";
import { RetentionPanels, type RetentionPanel } from "./RetentionPanels";
import { COMPARE_OPTIONS, COMPARE_PARAM, SCOPE_PARAM, parseCompare, parseScope, type CompareWith, type RetentionScopeParams } from "./retentionModel";
import { RetentionSection } from "./retentionShared";
import { type Drill } from "./retentionFormat";
import { StageLoop } from "./StageLoop";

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
const SECTIONS = ["clientela", "hoy", "nuevos", "camino", "barberos", "seguimiento"] as const;
type MetricsSectionId = (typeof SECTIONS)[number];
type RetentionSectionId = Exclude<MetricsSectionId, "seguimiento">;
const SECTION_KEYS = {
  clientela: "book.met.tab.clientela",
  hoy: "book.ret.tab.today",
  nuevos: "book.ret.tab.newcomers",
  camino: "book.ret.tab.journey",
  barberos: "book.ret.tab.barbers",
  seguimiento: "book.met.tab.followUps",
} as const;
const DEFAULT_SECTION: MetricsSectionId = "clientela";

export function RetentionPage() {
  const t = useAppT();
  const perms = useCustomerPermissions();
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
  const section: MetricsSectionId = (SECTIONS as readonly string[]).includes(requested ?? "") ? (requested as MetricsSectionId) : DEFAULT_SECTION;
  // El seguimiento lo ve quien gestiona; la clientela y la retención, además, solo quien ve el dinero.
  const allowed = perms.scope === "all" && (section === "seguimiento" || perms.showMoney);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Customers2Header tab="metrics" description={t("book.met.description")} />
      {perms.scope !== "all" ? (
        <EmptyState icon="lock" title={t("book.ret.forbidden")} />
      ) : (
        <div className="flex min-w-0 flex-col gap-8" data-testid="metrics">
          {/* En celular las seis no caben: se desplazan de lado en vez de cortarse. */}
          <div className="max-w-full overflow-x-auto md:overflow-visible">
            <ThemaTabs
              className="mb-0 w-max"
              fitContent
              tabs={SECTIONS.map((id) => ({ id, label: t(SECTION_KEYS[id]) }))}
              activeTabId={section}
              onTabChange={(next) => update({ [METRICS_SECTION_PARAM]: next === DEFAULT_SECTION ? null : next })}
            />
          </div>
          {!allowed ? (
            <EmptyState icon="lock" title={t("book.ret.forbidden")} />
          ) : section === "seguimiento" ? (
            <FollowUpMetricsBoard />
          ) : (
            <RetentionView section={section} params={params} update={update} />
          )}
        </div>
      )}
    </div>
  );
}

/**
 * La dirección vieja de Retención (`/clientes/retencion`, en enlaces guardados y en «Mi cartera»): lleva a Métricas con
 * los mismos filtros y, si no decía vista, a «Hoy», que era lo que abría.
 */
export function RetentionRedirect() {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  if (!next.has(METRICS_SECTION_PARAM)) next.set(METRICS_SECTION_PARAM, "hoy");
  return <Navigate to={`/clientes/metricas?${next.toString()}`} replace />;
}

/** Las vistas que leen el informe de retención: la clientela y las cuatro de Retención. */
function RetentionView({ section, params, update }: { section: RetentionSectionId; params: URLSearchParams; update: (changes: Readonly<Record<string, string | null>>) => void }) {
  const scope = parseScope(params);
  const query = useRetentionQuery(scope, true);
  const book = useBookQuery();
  return (
    <QueryBoundary
      query={query}
      loading={
        <div className="flex flex-col gap-section" data-testid="retention-loading">
          <Skeleton className="h-10 w-80 rounded-xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      }
    >
      {(data) => (
        <RetentionHome
          report={data}
          rows={book.data?.items ?? EMPTY_ROWS}
          scope={scope}
          section={section}
          compare={parseCompare(params)}
          onCompare={(compare) => update({ [COMPARE_PARAM]: compare === "month" ? null : compare })}
          refreshing={query.isFetching}
          onBranch={(branch) => update({ [SCOPE_PARAM.branch]: branch })}
          onMonths={(months) => update({ [SCOPE_PARAM.months]: months === DEFAULT_RETENTION_MONTHS ? null : String(months), [SCOPE_PARAM.from]: null, [SCOPE_PARAM.to]: null })}
          onRange={(from, to) => update({ [SCOPE_PARAM.from]: from, [SCOPE_PARAM.to]: to })}
        />
      )}
    </QueryBoundary>
  );
}

const EMPTY_ROWS: readonly BookRow[] = [];

interface RetentionHomeProps {
  report: RetentionReport;
  /** La clientela de la lista, para las cifras de «Clientela». */
  rows: readonly BookRow[];
  scope: RetentionScopeParams;
  section: RetentionSectionId;
  /** Contra qué cierre se comparan las cifras de «La clientela hoy». */
  compare: CompareWith;
  onCompare: (compare: CompareWith) => void;
  refreshing: boolean;
  onBranch: (branch: string | null) => void;
  onMonths: (months: RetentionMonths) => void;
  /** Un rango a mano, `AAAA-MM-DD`; `null` lo quita. */
  onRange: (from: string | null, to: string | null) => void;
}

/**
 * Arriba, el periodo y la sede (valen para todas las vistas) con la fecha de corte y cómo se cuenta; debajo, la vista
 * elegida. Cada detalle se abre en el mismo drawer.
 */
function RetentionHome({ report, rows, scope, section, compare, onCompare, refreshing, onBranch, onMonths, onRange }: RetentionHomeProps) {
  const t = useAppT();
  const [panel, setPanel] = React.useState<RetentionPanel>(null);
  const openDrill = React.useCallback((drill: Drill) => setPanel({ kind: "people", drill }), []);
  const openBarber = React.useCallback((id: string) => setPanel({ kind: "barber", id }), []);
  return (
    <div className="flex min-w-0 flex-col gap-8" data-testid="retention" aria-busy={refreshing}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ScopeBar report={report} scope={scope} section={section} compare={compare} onCompare={onCompare} onBranch={onBranch} onMonths={onMonths} onRange={onRange} />
        <ScopeInfo report={report} />
      </div>
      {section === "clientela" && <ClientelaSection report={report} rows={rows} onOpen={openDrill} />}
      {section === "hoy" && (
        <div className="flex min-w-0 flex-col gap-8" data-testid="retention-tab-hoy">
          <RetentionAdvice report={report} onOpen={openDrill} onBarber={openBarber} />
          <RetentionSection title={t("book.ret.pulse.section")} description={t("book.ret.pulse.sectionHint")}>
            <BookPulse report={report} compare={compare} onOpen={openDrill} />
          </RetentionSection>
        </div>
      )}
      {section === "nuevos" && (
        <RetentionSection title={t("book.ret.cohorts.section")} description={t("book.ret.cohorts.sectionHint")}>
          <CohortSection report={report} onOpen={openDrill} />
        </RetentionSection>
      )}
      {section === "camino" && (
        <RetentionSection title={t("book.ret.funnel.section")} description={t("book.ret.funnel.sectionHint")}>
          <StageLoop report={report} onOpen={openDrill} />
        </RetentionSection>
      )}
      {section === "barberos" && (
        <RetentionSection title={t("book.ret.barbers.section")} description={t("book.ret.barbers.sectionHint")}>
          <BarberSection report={report} onBarber={openBarber} />
        </RetentionSection>
      )}
      <RetentionPanels panel={panel} report={report} onClose={() => setPanel(null)} onOpen={setPanel} />
    </div>
  );
}

/** Un día local `AAAA-MM-DD`. */
const dayKey = (date: Date): string => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const MONTH_KEYS = { 1: "book.ret.scope.m1", 2: "book.ret.scope.m2", 3: "book.ret.scope.m3", 6: "book.ret.scope.m6", 12: "book.ret.scope.m12" } as const;

/**
 * El alcance del informe: la sede; el periodo (el último mes, dos, el trimestre, seis o doce meses, o unas fechas a
 * mano); y, en «Hoy», contra qué se compara. La fecha de corte y cómo se cuenta van junto a las pestañas.
 */
function ScopeBar({ report, scope, section, compare, onCompare, onBranch, onMonths, onRange }: Omit<RetentionHomeProps, "refreshing" | "rows">) {
  const t = useAppT();
  const branchId = React.useId();
  const custom = scope.from !== null && scope.to !== null;
  // El rango a medio elegir (solo el inicio) se guarda aparte: el informe cambia cuando está completo.
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const shown = draft ?? (custom ? { from: new Date(`${scope.from}T12:00:00`), to: new Date(`${scope.to}T12:00:00`) } : undefined);
  const pickRange = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && !range.to) return setDraft(range);
    setDraft(null);
    onRange(range?.from ? dayKey(range.from) : null, range?.from && range.to ? dayKey(range.to) : null);
  };
  return (
    // En escritorio todo va en una sola línea; en pantallas angostas se acomoda en varias.
    <div className="flex flex-wrap items-center gap-2 xl:flex-nowrap" data-testid="retention-scope">
      <label htmlFor={branchId} className="sr-only">
        {t("book.ret.scope.branch")}
      </label>
      <div className="w-full sm:w-44 xl:shrink-0">
        <SingleSelect
          id={branchId}
          data-testid="retention-branch"
          value={report.branch ?? ALL}
          onValueChange={(value) => onBranch(value === ALL ? null : value)}
          options={[{ value: ALL, label: t("book.ret.scope.allBranches") }, ...report.branches.map((id) => ({ value: id, label: branchName(id) }))]}
          className="min-h-9 px-3 py-1.5"
        />
      </div>
      <SegmentedControl
        className="w-auto max-w-full shrink-0 overflow-x-auto"
        size="sm"
        ariaLabel={t("book.ret.scope.months")}
        value={custom ? "" : String(scope.months)}
        onChange={(value) => {
          setDraft(null);
          onMonths(Number(value) as RetentionMonths);
        }}
        options={RETENTION_MONTHS.map((value) => ({ value: String(value), label: t(MONTH_KEYS[value]) }))}
      />
      <DateRangePicker className="w-full sm:w-52 xl:shrink-0" placeholder={t("book.ret.scope.dates")} value={shown} onChange={pickRange} data-testid="retention-range" />
      {section === "hoy" && (
        <div className="w-full sm:w-52 xl:shrink-0">
          <SingleSelect
            data-testid="retention-compare"
            aria-label={t("book.ret.scope.compare")}
            value={compare}
            onValueChange={(value) => onCompare(value as CompareWith)}
            options={COMPARE_OPTIONS.map((value) => ({ value, label: t(COMPARE_KEYS[value], { count: report.months }) }))}
            className="min-h-9 px-3 py-1.5"
          />
        </div>
      )}
    </div>
  );
}

/** La fecha de corte y cómo se cuenta cada cifra, a la derecha del periodo. */
function ScopeInfo({ report }: { report: RetentionReport }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-text-muted">{t("book.ret.scope.asOf", { date: formatDate(new Date(report.asOf), DATE) })}</span>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm">
            <Info /> {t("book.ret.rules.title")}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-[min(26rem,calc(100vw-2rem))]">
          <p className="mb-2 text-sm font-semibold text-text-primary">{t("book.ret.rules.title")}</p>
          <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs text-text-secondary">
            {RULE_KEYS.map((key) => (
              <li key={key}>{t(key)}</li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
}
