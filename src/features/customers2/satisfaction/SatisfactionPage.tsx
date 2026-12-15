import * as React from "react";
import { useSearchParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { EmptyState } from "@/components/feedback";
import { SegmentedControl } from "@/components/selection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccess } from "@/features/access";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useBranchId } from "@/features/team/teamUtils";
import { ThemaIcon } from "@/icons";
import { Customers2Header } from "../Customers2Header";
import { useBookQuery } from "../queries";
import { SatisfactionDrawer } from "./SatisfactionDrawer";
import { SatisfactionList } from "./SatisfactionList";
import { SatisfactionBarbers, SatisfactionCards, SatisfactionThemes } from "./SatisfactionOverview";
import { THEME_KEYS, VIEW_KEYS } from "./satisfactionLabels";
import {
  SATISFACTION_PARAM,
  SATISFACTION_PERIODS,
  SATISFACTION_VIEWS,
  barberRowsOf,
  datesInPeriod,
  hasFilters,
  inPeriod,
  matchesFilters,
  matchesView,
  parseFilters,
  parsePeriod,
  parseView,
  summaryOf,
  topThemes,
  type SatisfactionPeriod,
  type SatisfactionView,
} from "./satisfactionModel";
import { useSatisfactionQuery } from "./satisfactionQueries";
import type { SatisfactionReport, SatisfactionTheme } from "./satisfactionTypes";

/**
 * Clientes › Satisfacción: qué dicen los clientes de su visita. Arriba, las cifras del plazo frente al anterior —
 * promedio de estrellas, recomendación (NPS), cuántos contestan y cuántas malas esperan a alguien—; en medio, lo que
 * más gusta y molesta y cómo le va a cada barbero (los dos filtran la lista); abajo, cada respuesta con su cajón.
 * La vista, el plazo y los filtros viven en la URL, así se puede mandar el enlace a «las malas de Julián».
 */
export function SatisfactionPage() {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const query = useSatisfactionQuery();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Customers2Header tab="satisfaction" description={t("book.sat.description")} />
      {perms.scope !== "all" ? (
        <EmptyState icon="lock" title={t("book.sat.forbidden")} />
      ) : (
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
      )}
    </div>
  );
}

function SatisfactionBoard({ data }: { data: SatisfactionReport }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const access = useAccess();
  const book = useBookQuery();
  const [params, setParams] = useSearchParams();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const now = React.useMemo(() => new Date(), []);
  // Lo de la sede elegida en la cabecera, como el resto de pantallas de la operación.
  const branchId = useBranchId();
  const items = React.useMemo(() => data.items.filter((item) => item.branchId === branchId), [data.items, branchId]);
  const sent = React.useMemo(() => data.sent.filter((item) => item.branchId === branchId).map((item) => item.at), [data.sent, branchId]);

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
  const previous = inPeriod(items, period, now, 1);
  const summary = summaryOf(current, datesInPeriod(sent, period, now).length);
  const previousSummary = summaryOf(previous, datesInPeriod(sent, period, now, 1).length);
  const themes = topThemes(current);
  const barbers = barberRowsOf(current);
  const avatars = new Map((book.data?.barbers ?? []).map((barber) => [barber.id, barber.avatarUrl] as const));

  // Las vistas cuentan sobre lo filtrado (barbero, tema, estrellas): cambiar de vista no mueve sus números.
  const filtered = current.filter((item) => matchesFilters(item, filters));
  const base = current.filter((item) => matchesFilters(item, { ...filters, rating: null }) && matchesView(item, view));
  const rows = filtered.filter((item) => matchesView(item, view));
  const views = SATISFACTION_VIEWS.map((id) => ({ id, label: t(VIEW_KEYS[id]), count: filtered.filter((item) => matchesView(item, id)).length }));
  const open = items.find((item) => item.id === openId) ?? null;

  const setView = (next: SatisfactionView) => update({ [SATISFACTION_PARAM.view]: next === "all" ? null : next });
  const openAttention = () => {
    update({ [SATISFACTION_PARAM.view]: "attention", [SATISFACTION_PARAM.rating]: null, [SATISFACTION_PARAM.barber]: null, [SATISFACTION_PARAM.theme]: null });
    document.getElementById("satisfaction-list")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const clearFilters = () => update({ [SATISFACTION_PARAM.rating]: null, [SATISFACTION_PARAM.barber]: null, [SATISFACTION_PARAM.theme]: null, [SATISFACTION_PARAM.view]: null });
  // El número de respuestas ya va junto al título: aquí, lo que no se ve en las cifras de arriba.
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          ariaLabel={t("book.sat.period.label")}
          size="sm"
          value={String(period)}
          onChange={(value) => update({ [SATISFACTION_PARAM.period]: Number(value) === 90 ? null : value })}
          options={SATISFACTION_PERIODS.map((days: SatisfactionPeriod) => ({ value: String(days), label: t("book.sat.period.days", { days: formatNumber(days) }) }))}
        />
        <span className="text-xs text-text-muted">{t("book.sat.card.compare", { days: formatNumber(period) })}</span>
      </div>
      <SatisfactionCards current={summary} previous={previousSummary} days={period} onOpenAttention={openAttention} />
      <div className="grid gap-stack lg:grid-cols-2">
        <SatisfactionThemes good={themes.good} bad={themes.bad} active={filters.theme} onPick={(theme: SatisfactionTheme | null) => update({ [SATISFACTION_PARAM.theme]: theme })} />
        <SatisfactionBarbers rows={barbers} avatars={avatars} active={filters.barber} onPick={(barber) => update({ [SATISFACTION_PARAM.barber]: barber })} />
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
