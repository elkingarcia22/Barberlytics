import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { HeatmapLegend, bandForValue, type HeatBand, type HeatmapColumn, type HeatmapRow } from "@/components/charts";
import { InfoCard } from "@/components/layout";

interface CohortCardsProps {
  title: string;
  description: string;
  /** Por qué se agrupa: «Mes de primera visita». */
  groupLabel: string;
  actions: React.ReactNode;
  columns: readonly HeatmapColumn[];
  rows: readonly HeatmapRow[];
  bands: readonly HeatBand[];
  formatValue: (value: number) => string;
  onOpen: (row: HeatmapRow, column: HeatmapColumn) => void;
}

/**
 * Las cohortes en el teléfono: el mismo mapa sin deslizar de lado. El nombre del grupo deja de ser una columna y va
 * encima de sus celdas, así las cuatro medidas ocupan todo el ancho, se comparan hacia abajo y se tocan con el dedo.
 * Sin «Personalizar» ni pantalla completa: no queda nada fuera que haya que esconder o ampliar.
 */
export function CohortCards({ title, description, groupLabel, actions, columns, rows, bands, formatValue, onOpen }: CohortCardsProps) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <InfoCard accent title={title} description={description} testId="retention-cohorts" actions={<div className="flex w-full flex-wrap items-center gap-2">{actions}</div>}>
      <table className="w-full table-fixed border-separate border-spacing-x-1 border-spacing-y-0" data-testid="cohort-cards">
        <caption className="sr-only">{`${title}. ${groupLabel}`}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.id} scope="col" className="pb-1 align-bottom text-ui font-medium leading-tight text-text-muted">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        {rows.map((row) => (
          <tbody key={row.id}>
            <tr>
              <th scope="rowgroup" colSpan={columns.length} className="pb-1 pt-3 text-left font-normal">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-sm font-semibold text-text-primary">{row.label}</span>
                  <span className="text-ui tabular-nums text-text-muted">
                    {row.total ? [t("book.ret.cohorts.rowCount", { count: row.total, n: formatNumber(row.total) }), row.caption].filter(Boolean).join(" · ") : row.caption}
                  </span>
                </span>
              </th>
            </tr>
            {Boolean(row.total) && (
              <tr>
                {columns.map((column) => (
                  <CohortCell key={column.id} row={row} column={column} bands={bands} formatValue={formatValue} onOpen={onOpen} />
                ))}
              </tr>
            )}
          </tbody>
        ))}
      </table>
      <div className="flex flex-col gap-2">
        <HeatmapLegend bands={bands} />
        <p className="text-ui text-text-muted lg:line-clamp-1">{t("book.ret.cohorts.description")}</p>
      </div>
    </InfoCard>
  );
}

const CELL = "flex h-11 w-full items-center justify-center rounded-md text-sm font-bold tabular-nums";

function CohortCell({ row, column, bands, formatValue, onOpen }: { row: HeatmapRow; column: HeatmapColumn } & Pick<CohortCardsProps, "bands" | "formatValue" | "onOpen">) {
  const t = useAppT();
  const value = row.values[column.id];
  if (typeof value !== "number")
    return (
      <td className="p-0">
        <span className={cn(CELL, "bg-surface-muted font-medium text-text-muted")}>
          <span aria-hidden>—</span>
          <span className="sr-only">{t("book.ret.cohorts.tooSoon")}</span>
        </span>
      </td>
    );
  const band = bandForValue(value, bands);
  return (
    <td className="p-0">
      <button
        type="button"
        onClick={() => onOpen(row, column)}
        aria-label={[`${row.label}, ${column.label}: ${formatValue(value)}, ${band.label}.`, row.hints?.[column.id]].filter(Boolean).join(" ")}
        className={cn(CELL, "transition-opacity active:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
        style={{ backgroundColor: band.background, color: band.foreground, boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${band.border} 30%, transparent)` }}
      >
        {formatValue(value)}
      </button>
    </td>
  );
}
