import { CalendarCheck, Clock, TrendingDown, UserX } from "lucide-react";
import type * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { InfoCard, Stat } from "@/features/team/teamShared";
import { STAGE_KEYS } from "../bookModel";
import type { Forecast, ForecastMark, Predictability } from "../journey";
import type { BookRow } from "../types";

const DAY_MS = 86_400_000;
const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const MONTH: Intl.DateTimeFormatOptions = { month: "short" };

/** «Si no vuelve»: cada umbral con su tono, su icono y su nombre. «Le toca» no va: lo dice la próxima visita. */
const MARK_STYLE: Readonly<Record<Exclude<ForecastMark["kind"], "due">, { key: AppMessageKey; icon: React.ReactNode; tone: string; accent: string }>> = {
  late: { key: "book.v2.forecast.markLate", icon: <Clock />, tone: "text-status-warning", accent: "before:bg-status-warning/60" },
  slipping: { key: "book.v2.forecast.markSlipping", icon: <TrendingDown />, tone: "text-status-warning", accent: "before:bg-status-warning" },
  lost: { key: "book.v2.forecast.markLost", icon: <UserX />, tone: "text-status-negative", accent: "before:bg-status-negative" },
};

const PREDICTABILITY: Readonly<Record<Predictability, { title: AppMessageKey; hint: AppMessageKey; variant: "positive" | "warning" | "neutral" }>> = {
  steady: { title: "book.v2.forecast.steady", hint: "book.v2.forecast.steadyHint", variant: "positive" },
  variable: { title: "book.v2.forecast.variable", hint: "book.v2.forecast.variableHint", variant: "warning" },
  unknown: { title: "book.v2.forecast.unknown", hint: "book.v2.forecast.unknownHint", variant: "neutral" },
};

/** La fecha como hoja de calendario: el mes arriba, el día grande. */
function DateLeaf({ iso, tone }: { iso: string; tone: "brand" | "warning" }) {
  const { formatDate } = useLocale();
  const date = new Date(iso);
  return (
    <div className={cn("flex w-14 shrink-0 flex-col items-center overflow-hidden rounded-xl border bg-surface", tone === "warning" ? "border-status-warning/40" : "border-primary/40")} aria-hidden>
      <span className={cn("w-full py-0.5 text-center text-xs font-semibold uppercase", tone === "warning" ? "bg-status-warning/15 text-status-warning" : "bg-primary/15 text-primary")}>{formatDate(date, MONTH).replace(".", "")}</span>
      <span className="py-1 text-xl font-semibold tabular-nums text-text-primary">{date.getDate()}</span>
    </div>
  );
}

/**
 * «Lo que viene»: lo que se puede esperar del cliente si nada cambia, en tres bloques. Su próxima visita —la cita si la
 * tiene, o cuándo se le espera—; qué pasa en el calendario si no vuelve (tarde, se está yendo, perdido), y lo que haría
 * en un año a su ritmo. Qué tan fiable es todo va arriba, como insignia. Sale de su ritmo y de las reglas del motor, no
 * de la IA.
 */
export function ProfileForecast({ row, forecast, nameOf, avgTicket, showMoney, formatMoney, now }: { row: BookRow; forecast: Forecast; now: Date; nameOf: (id: string | null) => string | null; avgTicket: number | null; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate, formatNumber, formatRelativeTime } = useLocale();
  const next = row.state.nextAppointment;
  const date = (iso: string) => formatDate(new Date(iso), DATE);
  const daysFrom = (iso: string) => Math.round((new Date(iso).getTime() - now.getTime()) / DAY_MS);
  const relative = (iso: string) => {
    const days = daysFrom(iso);
    return days === 0 ? t("book.v2.forecast.today") : formatRelativeTime(days, "day");
  };

  if (!forecast.expectedAt) {
    return (
      <InfoCard title={t("book.v2.forecast.title")} description={t("book.v2.forecast.hint")}>
        <p className="text-sm text-text-secondary">{t("book.v2.forecast.empty")}</p>
      </InfoCard>
    );
  }

  const predictability = PREDICTABILITY[forecast.predictability];
  const nextIso = next ? next.start : forecast.expectedAt;
  const overdue = !next && daysFrom(forecast.expectedAt) < 0;
  const marks = forecast.marks.filter((mark): mark is ForecastMark & { kind: Exclude<ForecastMark["kind"], "due"> } => mark.kind !== "due");
  const showYearMoney = forecast.visitsPerYear !== null && showMoney && avgTicket !== null;
  const yearCount = [forecast.visitsPerYear !== null, showYearMoney, forecast.nextStage !== null].filter(Boolean).length;
  const hasYear = yearCount > 0;

  return (
    <InfoCard
      title={t("book.v2.forecast.title")}
      description={t("book.v2.forecast.hint")}
      actions={
        <Badge variant={predictability.variant} title={t(predictability.hint)}>
          {t(predictability.title)}
        </Badge>
      }
    >
      <div className="flex flex-col gap-5" data-testid="profile-v2-forecast">
        {/* La próxima visita: la cita, o cuándo se le espera. */}
        <div className="flex items-center gap-4 rounded-xl bg-surface-subtle p-4">
          <DateLeaf iso={nextIso} tone={overdue ? "warning" : "brand"} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-text-muted">{t(next ? "book.v2.forecast.nextBooked" : overdue ? "book.v2.forecast.nextOverdue" : "book.v2.forecast.nextExpected")}</p>
            <p className="text-base font-semibold text-text-primary first-letter:uppercase">{date(nextIso)}</p>
            <p className={cn("text-sm", overdue ? "text-status-warning" : "text-text-secondary")}>
              {next ? t("book.v2.forecast.withBarber", { when: relative(nextIso), barber: nameOf(next.barberId) ?? "—" }) : relative(nextIso)}
            </p>
          </div>
          {!next && <CalendarCheck className="hidden size-5 shrink-0 text-text-muted sm:block" aria-hidden />}
        </div>

        {/* Si no vuelve: lo que pasa en el calendario, en orden. */}
        {!next && marks.length > 0 && (
          <section aria-labelledby="forecast-if-not">
            <h4 id="forecast-if-not" className="mb-2 text-xs font-medium text-text-muted">
              {t("book.v2.forecast.marksLabel")}
            </h4>
            <ol className="grid gap-2 sm:grid-cols-3">
              {marks.map((mark) => {
                const style = MARK_STYLE[mark.kind];
                return (
                  <li key={mark.kind} className={cn("relative overflow-hidden rounded-lg bg-surface-subtle p-3 pl-4 before:absolute before:inset-y-0 before:left-0 before:w-1", style.accent)}>
                    <p className={cn("flex items-center gap-1.5 text-xs font-medium [&>svg]:size-3.5", style.tone)}>
                      {style.icon}
                      {t(style.key)}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-text-primary first-letter:uppercase">{date(mark.at)}</p>
                    <p className="text-xs text-text-muted">{relative(mark.at)}</p>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {/* A su ritmo, en un año. */}
        {hasYear && (
          <section aria-labelledby="forecast-year">
            <h4 id="forecast-year" className="mb-2 text-xs font-medium text-text-muted">
              {t("book.v2.forecast.yearTitle")}
            </h4>
            <div className={cn("grid grid-cols-2 gap-2", yearCount === 3 && "sm:grid-cols-3")}>
              {forecast.visitsPerYear !== null && <Stat label={t("book.v2.forecast.yearVisits")}>{formatNumber(forecast.visitsPerYear)}</Stat>}
              {showYearMoney && forecast.visitsPerYear !== null && avgTicket !== null && <Stat label={t("book.v2.forecast.yearMoney")}>{formatMoney(forecast.visitsPerYear * avgTicket)}</Stat>}
              {forecast.nextStage && (
                <Stat label={t("book.v2.forecast.nextStageLabel", { stage: t(STAGE_KEYS[forecast.nextStage.stage]) })}>
                  {forecast.nextStage.at ? t("book.v2.forecast.nextStageWhen", { count: forecast.nextStage.visitsLeft, date: formatDate(new Date(forecast.nextStage.at), { day: "numeric", month: "short" }) }) : t("book.v2.forecast.nextStageLeft", { count: forecast.nextStage.visitsLeft })}
                </Stat>
              )}
            </div>
          </section>
        )}

        <p className="text-xs text-text-muted">{t(predictability.hint)}</p>
      </div>
    </InfoCard>
  );
}
