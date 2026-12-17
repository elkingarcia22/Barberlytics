import type * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import type { ClientTrend, RatingBreakdown } from "./clientSatisfaction";
import { TrendBadge } from "./TrendBadge";

/*
 * Las piezas con las que se lee una calificación en un cajón: las cifras de la tarjeta de arriba y las filas de «cómo
 * califican a cada quien». Las mismas en el cliente, en Satisfacción, y en los detalles del Resumen.
 */

/** Una cifra de la tarjeta de arriba, en su columna. */
export function HeroFigure({ label, tone, children }: { label: string; tone?: "negative"; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 px-2">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className={cn("text-base font-semibold tabular-nums", tone === "negative" ? "text-status-negative" : "text-text-primary")}>{children}</dd>
    </div>
  );
}

export interface RatingRow extends RatingBreakdown {
  /** Hacia dónde va, si hay bastantes respuestas para decirlo. */
  trend?: { trend: ClientTrend; delta: number | null };
  /** Malas que nadie ha atendido: solo se dice si hay. */
  open?: number;
}

/** Desde este promedio hacia abajo la barra va en rojo. */
const LOW_AVERAGE = 2.5;

/** Cómo califican a cada barbero o servicio: cuántas veces, hacia dónde va y su promedio, con barra para comparar de un vistazo. */
export function RatingRows({ rows, leading, onPick, rowTestId }: { rows: readonly RatingRow[]; leading?: (row: RatingRow) => React.ReactNode; onPick?: (id: string) => void; rowTestId?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const one = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const withTrend = rows.some((row) => row.trend);
  return (
    <ul className="divide-y divide-border/60 border-y border-border/60">
      {rows.map((row) => {
        const content = (
          <>
            {leading?.(row)}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm text-text-primary">{row.label}</span>
              <span className="truncate text-xs text-text-muted">
                {t("book.sat.clients.count", { count: row.count })}
                {(row.open ?? 0) > 0 && <span className="text-status-negative"> · {t("book.sat.rows.open", { count: row.open ?? 0 })}</span>}
              </span>
            </span>
            {withTrend && <span className="flex w-16 shrink-0 justify-end">{row.trend && row.trend.trend !== "single" && <TrendBadge {...row.trend} level={row.average} compact />}</span>}
            <span aria-hidden className="hidden h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-border-strong sm:block">
              <span className={cn("block h-full rounded-full", row.average <= LOW_AVERAGE ? "bg-status-negative" : "bg-primary")} style={{ width: `${(row.average / 5) * 100}%` }} />
            </span>
            <span className="w-8 shrink-0 text-right text-sm font-semibold tabular-nums text-text-primary">{one(row.average)}</span>
          </>
        );
        return (
          <li key={row.id}>
            {onPick && row.id ? (
              <button
                type="button"
                onClick={() => onPick(row.id)}
                data-testid={rowTestId ? `${rowTestId}-${row.id}` : undefined}
                className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 py-2.5 text-left transition-colors duration-fast hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {content}
                <ChevronRight className="size-4 shrink-0 text-text-muted" aria-hidden />
              </button>
            ) : (
              <div className="flex items-center gap-3 py-2.5">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
