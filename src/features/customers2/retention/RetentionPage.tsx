import * as React from "react";
import { useSearchParams } from "react-router";
import { Info } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { EmptyState } from "@/components/feedback";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { branchName } from "@/features/customers/customersUtils";
import { RETENTION_MONTHS, type RetentionMonths } from "@/features/customers/engine/retention";
import { Customers2Header } from "../Customers2Header";
import { useRetentionQuery } from "../queries";
import type { RetentionReport } from "../retentionTypes";
import { BarberSection } from "./BarberSection";
import { BookPulse } from "./BookPulse";
import { CohortSection } from "./CohortSection";
import { RetentionAdvice } from "./RetentionAdvice";
import { RetentionPanels, type RetentionPanel } from "./RetentionPanels";
import { COMPARE_OPTIONS, COMPARE_PARAM, SCOPE_PARAM, parseCompare, parseScope, type CompareWith } from "./retentionModel";
import { RetentionSection } from "./retentionShared";
import { type Drill } from "./retentionFormat";
import { StageFunnel } from "./StageFunnel";

const ALL = "all";
const COMPARE_KEYS = { month: "book.ret.scope.compare.month", quarter: "book.ret.scope.compare.quarter", period: "book.ret.scope.compare.period" } as const;
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const RULE_KEYS = ["book.ret.rules.book", "book.ret.rules.value", "book.ret.rules.cohorts", "book.ret.rules.mature", "book.ret.rules.funnel", "book.ret.rules.barbers"] as const;

/**
 * Retención (docs/CLIENTES_REDISENO.md §4.3, rediseño del 2026-11-27), solo dueño y administrador. Responde, en este
 * orden, lo que el dueño viene a preguntar: qué toca ahora; cómo está la clientela entera hoy y si va mejor o peor;
 * si vuelven los nuevos y a quién; en qué etapa del camino se pierde la gente; y cómo le va a cada barbero con su
 * cartera. Habla el idioma de la ficha (condición, etapa, relación) y cada cifra abre a sus personas, con el paso
 * siguiente en Seguimiento o en la lista.
 */
export function RetentionPage() {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const allowed = perms.scope === "all" && perms.showMoney;
  const [params, setParams] = useSearchParams();
  const scope = parseScope(params);
  const query = useRetentionQuery(scope, allowed);
  const setParam = (key: string, value: string | null) =>
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value === null) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true }
    );
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Customers2Header tab="retention" description={t("book.ret.description")} />
      {!allowed ? (
        <EmptyState icon="lock" title={t("book.ret.forbidden")} />
      ) : (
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
              months={scope.months}
              compare={parseCompare(params)}
              onCompare={(compare) => setParam(COMPARE_PARAM, compare === "month" ? null : compare)}
              refreshing={query.isFetching}
              onBranch={(branch) => setParam(SCOPE_PARAM.branch, branch)}
              onMonths={(months) => setParam(SCOPE_PARAM.months, months === RETENTION_MONTHS[0] ? null : String(months))}
            />
          )}
        </QueryBoundary>
      )}
    </div>
  );
}

interface RetentionHomeProps {
  report: RetentionReport;
  months: RetentionMonths;
  /** Contra qué cierre se comparan las cifras de «La clientela hoy». */
  compare: CompareWith;
  onCompare: (compare: CompareWith) => void;
  refreshing: boolean;
  onBranch: (branch: string | null) => void;
  onMonths: (months: RetentionMonths) => void;
}

function RetentionHome({ report, months, compare, onCompare, refreshing, onBranch, onMonths }: RetentionHomeProps) {
  const t = useAppT();
  const [panel, setPanel] = React.useState<RetentionPanel>(null);
  const openDrill = React.useCallback((drill: Drill) => setPanel({ kind: "people", drill }), []);
  const openBarber = React.useCallback((id: string) => setPanel({ kind: "barber", id }), []);
  return (
    <div className="flex min-w-0 flex-col gap-8" data-testid="retention" aria-busy={refreshing}>
      <ScopeBar report={report} months={months} compare={compare} onCompare={onCompare} onBranch={onBranch} onMonths={onMonths} />
      <RetentionAdvice report={report} onOpen={openDrill} onBarber={openBarber} />
      <RetentionSection title={t("book.ret.pulse.section")} description={t("book.ret.pulse.sectionHint")}>
        <BookPulse report={report} compare={compare} onOpen={openDrill} />
      </RetentionSection>
      <RetentionSection title={t("book.ret.cohorts.section")} description={t("book.ret.cohorts.sectionHint")}>
        <CohortSection report={report} onOpen={openDrill} />
      </RetentionSection>
      <RetentionSection title={t("book.ret.funnel.section")} description={t("book.ret.funnel.sectionHint")}>
        <StageFunnel report={report} onOpen={openDrill} />
      </RetentionSection>
      <RetentionSection title={t("book.ret.barbers.section")} description={t("book.ret.barbers.sectionHint")}>
        <BarberSection report={report} onBarber={openBarber} />
      </RetentionSection>
      <RetentionPanels panel={panel} report={report} onClose={() => setPanel(null)} onOpen={setPanel} />
    </div>
  );
}

/** El alcance del informe: sede y cuántos meses; a la derecha, la fecha de corte y cómo se cuenta cada cifra. */
function ScopeBar({ report, months, compare, onCompare, onBranch, onMonths }: Omit<RetentionHomeProps, "refreshing">) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const branchId = React.useId();
  return (
    <div className="flex flex-wrap items-center gap-3" data-testid="retention-scope">
      <label htmlFor={branchId} className="sr-only">
        {t("book.ret.scope.branch")}
      </label>
      <div className="w-full sm:w-56">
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
        className="w-auto"
        ariaLabel={t("book.ret.scope.months")}
        value={String(months)}
        onChange={(value) => onMonths(Number(value) as RetentionMonths)}
        options={RETENTION_MONTHS.map((value) => ({ value: String(value), label: t("book.ret.scope.monthsValue", { count: value }) }))}
      />
      <div className="w-full sm:w-56">
        <SingleSelect
          data-testid="retention-compare"
          aria-label={t("book.ret.scope.compare")}
          value={compare}
          onValueChange={(value) => onCompare(value as CompareWith)}
          options={COMPARE_OPTIONS.map((value) => ({ value, label: t(COMPARE_KEYS[value], { count: months }) }))}
          className="min-h-9 px-3 py-1.5"
        />
      </div>
      <span className="text-xs text-text-muted sm:ml-auto">{t("book.ret.scope.asOf", { date: formatDate(new Date(report.asOf), DATE) })}</span>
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
