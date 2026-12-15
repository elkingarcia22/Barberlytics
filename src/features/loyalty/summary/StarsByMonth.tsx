import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { pct } from "@/features/marketing/campaignsModel";
import { monthDate, type OpinionMonth } from "./summaryModel";

const MONTH: Intl.DateTimeFormatOptions = { month: "short" };
const STARS = [5, 4, 3, 2, 1] as const;
/** Cuánto color lleva la celda más llena y la que tiene una sola: hasta ahí el número se lee en claro y en oscuro. */
const FULL = 60;
const FAINT = 10;

interface StarsByMonthProps {
  months: readonly OpinionMonth[];
  /** Desde cuántas estrellas una respuesta es mala (lo que dice la encuesta): esas filas van en rojo. */
  lowRating: number;
  onMonth: (month: string) => void;
  onSee: () => void;
  className?: string;
}

/**
 * Cuántas de cada estrella, mes a mes, como mapa de calor: más color, más respuestas. Se ve lo que el promedio esconde y
 * si las malas se concentran en algún mes. Tocar una celda abre ese mes.
 */
export function StarsByMonth({ months, lowRating, onMonth, onSee, className }: StarsByMonthProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const countOf = (row: OpinionMonth, stars: number) => row.summary.stars[stars - 1];
  const total = months.reduce((sum, row) => sum + row.summary.count, 0);
  const max = Math.max(1, ...months.flatMap((row) => row.summary.stars));
  const short = (row: OpinionMonth) => formatDate(monthDate(row.month), MONTH).replace(".", "");
  const fill = (stars: number, count: number) => {
    if (count === 0) return undefined;
    const color = stars <= lowRating ? "var(--color-negative)" : "var(--color-brand)";
    return `color-mix(in srgb, ${color} ${Math.round(FAINT + (count / max) * (FULL - FAINT))}%, var(--color-surface))`;
  };
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.dash.stars")}
      description={t("loyalty.stars.hint")}
      aside={total > 0 ? <FieldAction label={t("book.act.seeDetail")} onClick={onSee} testId="loyalty-stars-detail" /> : undefined}
      testId="loyalty-stars"
    >
      {total === 0 ? (
        <p className="text-sm text-text-muted">{t("book.sat.card.noAnswers")}</p>
      ) : (
        <div className="overflow-x-auto overflow-y-hidden">
          <table className="w-full table-fixed border-separate border-spacing-1 text-sm">
            <thead>
              <tr className="text-xs text-text-muted">
                <th scope="col" className="w-9">
                  <span className="sr-only">{t("loyalty.stars.column")}</span>
                </th>
                {months.map((row) => (
                  <th key={row.month} scope="col" className="min-w-8 font-normal">
                    {short(row)}
                  </th>
                ))}
                <th scope="col" className="w-20 text-right font-normal">
                  {t("loyalty.stars.total")}
                </th>
              </tr>
            </thead>
            <tbody>
              {STARS.map((stars) => {
                const sum = months.reduce((acc, row) => acc + countOf(row, stars), 0);
                return (
                  <tr key={stars}>
                    <th scope="row" className="whitespace-nowrap text-left text-xs font-normal text-text-secondary">
                      {stars} ★
                    </th>
                    {months.map((row) => {
                      const count = countOf(row, stars);
                      return (
                        <td key={row.month} className="h-11 p-0">
                          {count === 0 ? (
                            <span className="flex h-11 items-center justify-center rounded-md bg-muted/40 text-xs text-text-muted">0</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onMonth(row.month)}
                              aria-label={t("loyalty.stars.cell", { count: formatNumber(count), stars, month: short(row) })}
                              className="flex h-11 w-full items-center justify-center rounded-md font-medium tabular-nums text-text-primary transition-shadow duration-fast hover:ring-2 hover:ring-ring/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              style={{ backgroundColor: fill(stars, count) }}
                            >
                              {formatNumber(count)}
                            </button>
                          )}
                        </td>
                      );
                    })}
                    <td className="whitespace-nowrap text-right tabular-nums">
                      <span className="font-semibold text-text-primary">{formatNumber(sum)}</span> <span className="text-xs text-text-muted">{pct(sum, total)}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </RetentionCard>
  );
}
