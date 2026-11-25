import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { LOST_AT, SLIPPING_AT } from "@/features/customers/engine/rules";
import { InfoCard } from "@/features/team/teamShared";
import { rhythmLabel } from "../bookModel";
import type { VisitGap } from "../journey";

const SHORT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/** El tono de cada intervalo contra su ritmo de hoy: a tiempo, largo (el doble) o una ausencia (el triple). */
function gapTone(days: number, rhythm: number | null): string {
  if (rhythm === null) return "bg-primary/70";
  if (days >= rhythm * LOST_AT) return "bg-destructive/70";
  if (days >= rhythm * SLIPPING_AT) return "bg-warning";
  return "bg-primary/70";
}

/** Cuántos días tardó en volver cada vez, en barras, con una línea en su ritmo: se ve si es constante o si se va y vuelve. */
export function GapChart({ gaps, rhythm, onSelect }: { gaps: readonly VisitGap[]; rhythm: number | null; /** Con él, cada barra se toca para abrir esa visita. */ onSelect?: (at: string) => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const recent = gaps.slice(-12);
  const label = rhythm === null ? t("book.rhythm.none") : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });
  if (recent.length === 0) {
    return (
      <InfoCard title={t("book.v2.journey.gaps")} description={t("book.v2.journey.gapsNone")}>
        <p className="text-sm text-text-secondary">{t("book.v2.journey.gapsEmpty")}</p>
      </InfoCard>
    );
  }
  const max = Math.max(...recent.map((gap) => gap.days), rhythm ?? 0) * 1.1;
  return (
    <InfoCard title={t("book.v2.journey.gaps")} description={t("book.v2.journey.gapsHint")}>
      <figure className="flex flex-col gap-2" data-testid="profile-v2-gaps">
        {/* La etiqueta del ritmo va como leyenda, fuera del área de las barras, para que nunca se monte sobre ellas. */}
        {rhythm !== null && (
          <p className="flex items-center gap-2 text-xs text-text-muted">
            <span aria-hidden className="w-5 border-t-2 border-dashed border-text-primary/70" />
            {t("book.v2.journey.rhythmLegend", { rhythm: label.toLocaleLowerCase() })}
          </p>
        )}
        <div className="relative h-32">
          <ol className="flex h-full items-end gap-1">
            {recent.map((gap) => (
              <li key={gap.at} className="flex h-full flex-1 flex-col justify-end" title={`${formatDate(new Date(gap.at), SHORT)} · ${t("book.v2.journey.daysValue", { count: formatNumber(gap.days) })}`}>
                {onSelect ? (
                  <button type="button" onClick={() => onSelect(gap.at)} className="group flex h-full w-full flex-col justify-end rounded-t-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className={cn("block w-full rounded-t-sm transition-opacity group-hover:opacity-80", gapTone(gap.days, rhythm))} style={{ height: `${Math.max(4, (gap.days / max) * 100)}%` }} />
                    <span className="sr-only">{`${formatDate(new Date(gap.at), SHORT)}: ${t("book.v2.journey.daysValue", { count: formatNumber(gap.days) })}`}</span>
                  </button>
                ) : (
                  <>
                    <span className={cn("block w-full rounded-t-sm", gapTone(gap.days, rhythm))} style={{ height: `${Math.max(4, (gap.days / max) * 100)}%` }} />
                    <span className="sr-only">{`${formatDate(new Date(gap.at), SHORT)}: ${t("book.v2.journey.daysValue", { count: formatNumber(gap.days) })}`}</span>
                  </>
                )}
              </li>
            ))}
          </ol>
          {/* La línea del ritmo va encima de las barras y no recibe clics. */}
          {rhythm !== null && <div aria-hidden className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-text-primary/70" style={{ bottom: `${(rhythm / max) * 100}%` }} />}
        </div>
        <figcaption className="flex justify-between text-xs text-text-muted">
          <span>{formatDate(new Date(recent[0].at), SHORT)}</span>
          <span>{formatDate(new Date(recent[recent.length - 1].at), SHORT)}</span>
        </figcaption>
      </figure>
    </InfoCard>
  );
}
