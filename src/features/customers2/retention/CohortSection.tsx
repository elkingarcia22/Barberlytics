import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { FAVORABILITY_BANDS, HeatmapMatrix, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { COHORT_RETURN_DAYS } from "@/features/customers/engine/retention";
import type { RetentionReport, ReturnedToId } from "../retentionTypes";
import { cohortCellOf, isSmallCohort, matureOf } from "./retentionModel";
import { RetentionCard } from "./retentionShared";
import { usePercent, type OpenDrill } from "./retentionFormat";

const MONTH: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" };
const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const ACTIVE_COLUMN = "active";
/** Una cohorte madura de menos clientes que esto se lee como señal, no como conclusión. */
const SMALL_MATURE = 20;

const BAND_KEYS: Readonly<Record<string, AppMessageKey>> = {
  critical: "book.ret.cohorts.band.critical",
  low: "book.ret.cohorts.band.low",
  medium: "book.ret.cohorts.band.medium",
  good: "book.ret.cohorts.band.good",
  excellent: "book.ret.cohorts.band.excellent",
};

const RETURNED_TO: readonly { id: ReturnedToId; key: AppMessageKey; color: string }[] = [
  { id: "sameRequested", key: "book.ret.returnedTo.sameRequested", color: "var(--color-brand)" },
  { id: "sameUnrequested", key: "book.ret.returnedTo.sameUnrequested", color: "color-mix(in srgb, var(--color-brand) 55%, var(--color-surface))" },
  { id: "other", key: "book.ret.returnedTo.other", color: "color-mix(in srgb, var(--color-text-muted) 60%, transparent)" },
  { id: "none", key: "book.ret.returnedTo.none", color: "var(--color-negative)" },
];

/**
 * «¿Vuelven los nuevos?»: a la izquierda, una fila por mes de primera visita y en cada columna qué parte volvió a los
 * 30, 60 y 90 días —y cuántos siguen viniendo hoy—, en la escala de calor del sistema. Un «—» es que todavía no tuvieron
 * esos días: no se juzga a nadie antes de tiempo. A la derecha, la cohorte madura fija y a quién volvieron.
 */
export function CohortSection({ report, onOpen }: { report: RetentionReport; onOpen: OpenDrill }) {
  return (
    <div className="flex min-w-0 flex-wrap items-start gap-stack">
      <CohortTable report={report} onOpen={onOpen} className="min-w-0 flex-[3_1_32rem]" />
      <ReturnedTo report={report} onOpen={onOpen} className="min-w-0 flex-[2_1_20rem]" />
    </div>
  );
}

function CohortTable({ report, onOpen, className }: { report: RetentionReport; onOpen: OpenDrill; className?: string }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const monthLabel = (key: string) => formatDate(new Date(`${key}-15T12:00:00`), MONTH);
  const bands = React.useMemo(() => FAVORABILITY_BANDS.map((band) => ({ ...band, label: t(BAND_KEYS[band.id]) })), [t]);
  const columns: HeatmapColumn[] = [...COHORT_RETURN_DAYS.map((days) => ({ id: String(days), label: t("book.ret.cohorts.within", { days }) })), { id: ACTIVE_COLUMN, label: t("book.ret.cohorts.active") }];
  const rows: HeatmapRow[] = report.cohorts.map((cohort) => {
    const size = cohort.ids.length;
    const caption = size === 0 ? t("book.ret.cohorts.empty") : isSmallCohort(cohort) ? t("book.ret.cohorts.smallCaption", { count: size, n: formatNumber(size) }) : t("book.ret.cohorts.caption", { count: size, n: formatNumber(size) });
    const values: Record<string, number | null> = Object.fromEntries(COHORT_RETURN_DAYS.map((days) => [String(days), cohortCellOf(cohort, days).value]));
    values[ACTIVE_COLUMN] = size === 0 ? null : Math.round((cohort.active.length / size) * 1000) / 10;
    return { id: cohort.month, label: monthLabel(cohort.month), caption, values };
  });

  const openCell = (row: HeatmapRow, column: HeatmapColumn) => {
    const cohort = report.cohorts.find((item) => item.month === row.id);
    if (!cohort) return;
    if (column.id === ACTIVE_COLUMN) {
      const gone = cohort.ids.filter((id) => !cohort.active.includes(id));
      onOpen({ title: t("book.ret.cohorts.drillActive", { month: row.label }), groups: [{ label: t("book.ret.cohorts.active"), ids: cohort.active }, { label: t("book.ret.cohorts.notActive"), ids: gone }] });
      return;
    }
    const cell = cohortCellOf(cohort, Number(column.id));
    onOpen({
      title: t("book.ret.cohorts.drill", { month: row.label, days: column.id }),
      description: cell.eligible < cohort.ids.length ? t("book.ret.cohorts.drillPending", { count: cohort.ids.length - cell.eligible, n: formatNumber(cohort.ids.length - cell.eligible) }) : undefined,
      groups: [
        { label: t("book.ret.cohorts.returned"), ids: cell.returned },
        { label: t("book.ret.cohorts.missed"), ids: cell.missed },
      ],
      followUp: cell.missed.length > 0 ? "noSecond" : null,
    });
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)} data-testid="retention-cohorts">
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-text-primary">{t("book.ret.cohorts.title")}</h3>
        <p className="text-xs text-text-muted">{t("book.ret.cohorts.description")}</p>
      </div>
      {/* La matriz ya trae su borde y su scroll horizontal: no va dentro de otra tarjeta. */}
      <div className="min-w-0 overflow-x-auto">
        <HeatmapMatrix columns={columns} rows={rows} bands={bands} rowHeaderLabel={t("book.ret.cohorts.rowHeader")} formatValue={(value) => `${formatNumber(Math.round(value))} %`} onCellClick={openCell} caption={t("book.ret.cohorts.title")} />
      </div>
    </div>
  );
}

/** La cohorte madura (primera visita hace 90–180 días): cuántos volvieron y a quién, en una barra y cuatro filas que se abren. */
function ReturnedTo({ report, onOpen, className }: { report: RetentionReport; onOpen: OpenDrill; className?: string }) {
  const t = useAppT();
  const percent = usePercent();
  const { formatDate, formatNumber } = useLocale();
  const mature = matureOf(report);
  const { buckets } = report.mature;
  return (
    <RetentionCard
      className={className}
      title={t("book.ret.returnedTo.title")}
      description={t("book.ret.returnedTo.window", { from: formatDate(new Date(report.mature.from), DATE), to: formatDate(new Date(report.mature.to), DATE), days: report.mature.observeDays })}
      testId="retention-returned-to"
    >
      {mature.size === 0 ? (
        <p className="text-sm text-text-secondary">{t("book.ret.returnedTo.empty")}</p>
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold tabular-nums text-text-primary">{percent(mature.share)}</span>
            <span className="text-sm text-text-secondary">{t("book.ret.returnedTo.headline", { returned: formatNumber(mature.returned), total: formatNumber(mature.size) })}</span>
          </div>
          <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={t("book.ret.returnedTo.title")}>
            {RETURNED_TO.map((item) => {
              const count = buckets[item.id].length;
              return count === 0 ? null : <span key={item.id} className="h-full" style={{ width: `${(count / mature.size) * 100}%`, backgroundColor: item.color }} />;
            })}
          </div>
          <ul className="flex flex-col">
            {RETURNED_TO.map((item) => {
              const ids = buckets[item.id];
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={ids.length === 0}
                    onClick={() => onOpen({ title: t(item.key), groups: [{ label: t("book.ret.people.all"), ids }], followUp: item.id === "none" ? "noSecond" : null })}
                    className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", ids.length > 0 ? "hover:bg-surface-muted" : "opacity-50")}
                  >
                    <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="min-w-0 flex-1 truncate text-text-secondary">{t(item.key)}</span>
                    <span className="font-semibold tabular-nums text-text-primary">{formatNumber(ids.length)}</span>
                    <span className="w-14 text-right text-xs tabular-nums text-text-muted">{percent(Math.round((ids.length / mature.size) * 1000) / 10)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {mature.size < SMALL_MATURE && <p className="text-xs text-text-muted">{t("book.ret.small", { count: mature.size })}</p>}
        </>
      )}
    </RetentionCard>
  );
}
