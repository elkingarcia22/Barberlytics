import * as React from "react";
import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { SegmentedControl } from "@/components/selection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccess } from "@/features/access";
import { useBranchId } from "@/features/team/teamUtils";
import { ThemaIcon } from "@/icons";
import { LoyaltyShell } from "@/features/loyalty/LoyaltyHeader";
import { SatisfactionDrawer } from "./SatisfactionDrawer";
import { SatisfactionList } from "./SatisfactionList";
import { THEME_KEYS, VIEW_KEYS } from "./satisfactionLabels";
import {
  SATISFACTION_PARAM,
  SATISFACTION_PERIODS,
  SATISFACTION_VIEWS,
  barberRowsOf,
  hasFilters,
  inPeriod,
  matchesFilters,
  matchesView,
  parseFilters,
  parsePeriod,
  parseView,
  summaryOf,
  type SatisfactionPeriod,
  type SatisfactionView,
} from "./satisfactionModel";
import { useSatisfactionQuery, useSurveySettingsQuery } from "./satisfactionQueries";
import { DEFAULT_SURVEY_SETTINGS } from "./satisfactionTypes";
import type { SatisfactionReport } from "./satisfactionTypes";

/**
 * Fidelización › Satisfacción: cada respuesta de la encuesta, con su cajón para atender las malas. Las cifras, lo que
 * más mencionan y cómo califican a cada barbero viven en el Resumen, que trae aquí sus filtros (tema, barbero, grupo
 * del NPS). La vista, el plazo y los filtros viven en la URL, así se puede mandar el enlace a «las malas de Julián».
 */
export function SatisfactionPage() {
  const t = useAppT();
  return (
    <LoyaltyShell tab="satisfaction" description={t("book.sat.description")}>
      <SatisfactionContent />
    </LoyaltyShell>
  );
}

function SatisfactionContent() {
  const query = useSatisfactionQuery();
  return (
    <QueryBoundary
      query={query}
      loading={
        <div className="flex flex-col gap-section" data-testid="satisfaction-loading">
          <div className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="h-32 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      }
    >
      {(data) => <SatisfactionBoard data={data} />}
    </QueryBoundary>
  );
}

function SatisfactionBoard({ data }: { data: SatisfactionReport }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const access = useAccess();
  const settings = useSurveySettingsQuery();
  const respondHours = (settings.data ?? DEFAULT_SURVEY_SETTINGS).respondHours;
  const [params, setParams] = useSearchParams();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const now = React.useMemo(() => new Date(), []);
  // Lo de la sede elegida en la cabecera, como el resto de pantallas de la operación.
  const branchId = useBranchId();
  const items = React.useMemo(() => data.items.filter((item) => item.branchId === branchId), [data.items, branchId]);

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
      { replace: true },
    );

  const period = parsePeriod(params.get(SATISFACTION_PARAM.period));
  const view = parseView(params.get(SATISFACTION_PARAM.view));
  const filters = parseFilters(params);

  const current = inPeriod(items, period, now);
  const summary = summaryOf(current, 0);
  const barbers = barberRowsOf(current);

  // Las vistas cuentan sobre lo filtrado (barbero, tema, estrellas): cambiar de vista no mueve sus números.
  const filtered = current.filter((item) => matchesFilters(item, filters));
  const base = current.filter((item) => matchesFilters(item, { ...filters, rating: null }) && matchesView(item, view));
  const rows = filtered.filter((item) => matchesView(item, view));
  const views = SATISFACTION_VIEWS.map((id) => ({ id, label: t(VIEW_KEYS[id]), count: filtered.filter((item) => matchesView(item, id)).length }));
  const open = items.find((item) => item.id === openId) ?? null;

  const setView = (next: SatisfactionView) => update({ [SATISFACTION_PARAM.view]: next === "all" ? null : next });
  const clearFilters = () => update({ [SATISFACTION_PARAM.rating]: null, [SATISFACTION_PARAM.barber]: null, [SATISFACTION_PARAM.theme]: null, [SATISFACTION_PARAM.view]: null });
  // El número de respuestas ya va junto al título: aquí, cuántas dejaron además la reseña pública.
  const listSummary = summary.publicReviews > 0 ? t("book.sat.list.summaryPublic", { count: formatNumber(summary.publicReviews) }) : t("book.sat.list.hint");
  const barberName = filters.barber === null ? null : (barbers.find((row) => (row.barberId ?? "") === filters.barber)?.name ?? null);

  return (
    <div className="flex flex-col gap-section" data-testid="satisfaction">
      {data.sample && (
        <Alert variant="info" data-testid="satisfaction-sample">
          <ThemaIcon name="info" />
          <AlertTitle>{t("book.sat.sample.title")}</AlertTitle>
          <AlertDescription>{t("book.sat.sample.hint")}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl
          ariaLabel={t("book.sat.period.label")}
          size="sm"
          value={String(period)}
          onChange={(value) => update({ [SATISFACTION_PARAM.period]: Number(value) === 90 ? null : value })}
          options={SATISFACTION_PERIODS.map((days: SatisfactionPeriod) => ({ value: String(days), label: t("book.sat.period.days", { days: formatNumber(days) }) }))}
        />
      </div>
      {hasFilters({ ...filters, rating: null }) && (
        <div className="flex flex-wrap items-center gap-2" data-testid="satisfaction-applied">
          {barberName && (
            <Badge variant="outline" className="gap-1">
              {barberName}
              <button type="button" aria-label={t("book.sat.filter.remove", { name: barberName })} onClick={() => update({ [SATISFACTION_PARAM.barber]: null })}>
                <ThemaIcon name="close" className="size-3" />
              </button>
            </Badge>
          )}
          {filters.theme && (
            <Badge variant="outline" className="gap-1">
              {t(THEME_KEYS[filters.theme])}
              <button type="button" aria-label={t("book.sat.filter.remove", { name: t(THEME_KEYS[filters.theme]) })} onClick={() => update({ [SATISFACTION_PARAM.theme]: null })}>
                <ThemaIcon name="close" className="size-3" />
              </button>
            </Badge>
          )}
          <Button size="xs" variant="ghost" onClick={clearFilters}>
            {t("book.clearFilters")}
          </Button>
        </div>
      )}
      <SatisfactionList
        respondHours={respondHours}
        rows={rows}
        base={base}
        views={views}
        view={view}
        onViewChange={setView}
        filters={filters}
        onRating={(rating) => update({ [SATISFACTION_PARAM.rating]: rating === null ? null : String(rating) })}
        onClearFilters={clearFilters}
        summary={listSummary}
        onOpen={(item) => setOpenId(item.id)}
        nothing={current.length === 0}
      />
      <SatisfactionDrawer item={open} onClose={() => setOpenId(null)} readOnly={access.isBarber || access.previewing === true} />
    </div>
  );
}
