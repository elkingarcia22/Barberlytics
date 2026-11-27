import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { MetricCard, MetricRing, useChartPalette } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { InfoCard } from "@/features/team/teamShared";
import { STAGE_KEYS } from "../bookModel";
import type { Forecast, ForecastMark, Predictability } from "../journey";
import type { BookRow } from "../types";

const DAY_MS = 86_400_000;
const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

const PREDICTABILITY: Readonly<Record<Predictability, { title: AppMessageKey; hint: AppMessageKey; variant: "positive" | "warning" | "neutral" }>> = {
  steady: { title: "book.v2.forecast.steady", hint: "book.v2.forecast.steadyHint", variant: "positive" },
  variable: { title: "book.v2.forecast.variable", hint: "book.v2.forecast.variableHint", variant: "warning" },
  unknown: { title: "book.v2.forecast.unknown", hint: "book.v2.forecast.unknownHint", variant: "neutral" },
};

/** Las paradas que vienen, con su nombre. «due» es la de volver (o su cita, si la tiene). */
const STOP_KEYS: Readonly<Record<ForecastMark["kind"] | "booked", AppMessageKey>> = {
  booked: "book.v2.forecast.nextBooked",
  due: "book.v2.forecast.stopDue",
  late: "book.v2.forecast.markLate",
  slipping: "book.v2.forecast.markSlipping",
  lost: "book.v2.forecast.markLost",
};

interface Stop {
  key: string;
  label: string;
  at: string;
  /** La parada de hoy: la que brilla. */
  today?: boolean;
  /** Lo que está mal (se da por perdido): en rojo. */
  bad?: boolean;
  detail?: string;
}

/**
 * «Lo que viene»: lo que se puede esperar del cliente si nada cambia. Arriba, una línea de paradas en el tiempo —hoy,
 * cuándo le toca volver (o su cita) y, si no vuelve, cuándo pasa a tarde, se está yendo y se da por perdido— con hoy
 * encendido y cada parada con su fecha y cuánto falta. Abajo, en columnas con su rótulo, las cifras de un año a su
 * ritmo. Qué tan fiable es todo va arriba, como insignia. Sale de su ritmo y de las reglas del motor, no de la IA.
 */
export function ProfileForecast({ row, forecast, nameOf, avgTicket, showMoney, formatMoney, now, tiled = false }: { row: BookRow; forecast: Forecast; now: Date; nameOf: (id: string | null) => string | null; avgTicket: number | null; showMoney: boolean; formatMoney: (value: number) => string; /** Como mosaico de tarjetas, para «Resumen 2». */ tiled?: boolean }) {
  const t = useAppT();
  const palette = useChartPalette();
  const { formatDate, formatNumber, formatRelativeTime } = useLocale();
  const next = row.state.nextAppointment;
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
  // Con cita: hoy y la cita. Sin ella: volver y, si no vuelve, las demás paradas; hoy va en su sitio por fecha.
  const upcoming: Stop[] = next
    ? [{ key: "booked", label: t(STOP_KEYS.booked), at: next.start, detail: nameOf(next.barberId) ?? undefined }]
    : [{ key: "due", label: t(STOP_KEYS.due), at: forecast.expectedAt }, ...forecast.marks.filter((mark) => mark.kind !== "due").map((mark): Stop => ({ key: mark.kind, label: t(STOP_KEYS[mark.kind]), at: mark.at, bad: mark.kind === "lost" }))];
  const stops: Stop[] = [...upcoming, { key: "today", label: t("book.v2.moment.today"), at: now.toISOString(), today: true }].sort((a, b) => a.at.localeCompare(b.at));
  const todayIndex = stops.findIndex((stop) => stop.today);

  const showYearMoney = forecast.visitsPerYear !== null && showMoney && avgTicket !== null;
  const figures = [
    forecast.visitsPerYear !== null ? { key: "visits", eyebrow: t("book.v2.forecast.yearVisits"), value: formatNumber(forecast.visitsPerYear), caption: t("book.v2.forecast.yearVisitsHint") } : null,
    showYearMoney && forecast.visitsPerYear !== null && avgTicket !== null ? { key: "money", eyebrow: t("book.v2.forecast.yearMoney"), value: formatMoney(forecast.visitsPerYear * avgTicket), caption: t("book.v2.forecast.yearMoneyHint", { ticket: formatMoney(avgTicket) }) } : null,
    forecast.nextStage
      ? {
          key: "stage",
          eyebrow: t("book.v2.forecast.nextStageLabel", { stage: t(STAGE_KEYS[forecast.nextStage.stage]) }),
          value: t("book.v2.forecast.nextStageLeft", { count: forecast.nextStage.visitsLeft }),
          caption: forecast.nextStage.at ? t("book.v2.forecast.nextStageBy", { date: formatDate(new Date(forecast.nextStage.at), { day: "numeric", month: "short" }) }) : undefined,
        }
      : null,
  ].filter((figure): figure is { key: string; eyebrow: string; value: string; caption: string | undefined } => figure !== null);

  const stopsLine = (
    <>
    {/* La línea de paradas: a partes iguales (no a escala), hoy encendido; debajo, cuánto falta, qué es y la fecha. */}
    <ol className="grid" style={{ gridTemplateColumns: `repeat(${stops.length}, minmax(0, 1fr))` }} aria-label={t("book.v2.forecast.marksLabel")}>
      {stops.map((stop, index) => (
        <li key={stop.key} className="relative flex min-w-0 flex-col items-center gap-2 px-1 text-center" aria-current={stop.today ? "date" : undefined}>
          {index > 0 && <span aria-hidden className={cn("absolute top-3 right-1/2 left-[-50%] h-px", index <= todayIndex ? "bg-primary" : "bg-primary/40")} />}
          <span aria-hidden className="relative flex size-6 items-center justify-center">
            {stop.today ? (
              <span className="size-5 rounded-full bg-text-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.25),0_0_16px_4px_hsl(var(--primary)/0.45)]" />
            ) : (
              <span className={cn("size-3 rounded-full", stop.bad ? "bg-status-negative" : index < todayIndex ? "bg-primary" : "border-2 border-primary bg-surface")} />
            )}
          </span>
          <span className={cn("font-mono text-xs uppercase tracking-wider", stop.bad ? "text-status-negative" : "text-primary")}>{stop.today ? formatDate(now, { day: "numeric", month: "short" }) : relative(stop.at)}</span>
          <span className={cn("max-w-full text-sm leading-tight", stop.today ? "font-semibold text-text-primary" : "text-text-secondary")}>{stop.label}</span>
          {!stop.today && <span className="text-xs tabular-nums text-text-muted first-letter:uppercase">{[formatDate(new Date(stop.at), DATE), stop.detail].filter(Boolean).join(" · ")}</span>}
        </li>
      ))}
    </ol>
    </>
  );

  if (tiled) {
    const nextStage = forecast.nextStage;
    const stageTarget = nextStage ? row.state.completedVisits + nextStage.visitsLeft : 0;
    const stageShare = nextStage && stageTarget > 0 ? Math.round((row.state.completedVisits / stageTarget) * 100) : 0;
    const yearMoney = showYearMoney && forecast.visitsPerYear !== null && avgTicket !== null ? formatMoney(forecast.visitsPerYear * avgTicket) : null;
    return (
      <div className="grid grid-cols-1 gap-stack lg:grid-cols-12" data-testid="profile-v2-forecast">
        {/* Cuándo se le espera: la línea de paradas a lo ancho, con qué tan fiable es arriba. */}
        <section className="flex min-w-0 flex-col gap-5 rounded-2xl border border-border/60 bg-surface p-card shadow-card lg:col-span-8" aria-labelledby="forecast-when">
          <div className="flex items-center justify-between gap-3">
            <h3 id="forecast-when" className="flex items-center gap-inline text-sm font-semibold text-text-primary">
              <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
              {t("book.v2.forecast.whenTitle")}
            </h3>
            <Badge variant={predictability.variant} title={t(predictability.hint)}>
              {t(predictability.title)}
            </Badge>
          </div>
          {stopsLine}
          <p className="mt-auto text-xs text-text-muted">{t(predictability.hint)}</p>
        </section>
        {/* Lo que daría un año a su ritmo y lo que le falta para la etapa siguiente, apiladas al lado. */}
        <div className="grid min-w-0 gap-stack sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
          <MetricCard
            label={t("book.v2.forecast.yearTitle")}
            value={forecast.visitsPerYear === null ? "—" : t("book.v2.forecast.yearVisitsValue", { count: forecast.visitsPerYear })}
            caption={yearMoney && nextStage ? t("book.v2.forecast.yearMoneyCaption", { amount: yearMoney }) : t("book.v2.forecast.yearVisitsHint")}
            icon="calendar"
          />
          {/* Si aún le queda etapa, cuánto le falta (con su anillo); si ya está arriba, lo que dejaría en un año. */}
          {nextStage ? (
            <MetricCard
              label={t("book.v2.forecast.nextStageLabel", { stage: t(STAGE_KEYS[nextStage.stage]) })}
              value={t("book.v2.forecast.nextStageLeft", { count: nextStage.visitsLeft })}
              caption={nextStage.at ? t("book.v2.forecast.nextStageBy", { date: formatDate(new Date(nextStage.at), { day: "numeric", month: "short" }) }) : undefined}
              icon="award"
              chart={<MetricRing value={stageShare} color={palette.brand} label={`${formatNumber(stageShare)}%`} ariaLabel={t("book.v2.forecast.nextStageLabel", { stage: t(STAGE_KEYS[nextStage.stage]) })} />}
            />
          ) : (
            yearMoney &&
            avgTicket !== null && <MetricCard label={t("book.v2.forecast.yearMoney")} value={yearMoney} caption={t("book.v2.forecast.yearMoneyHint", { ticket: formatMoney(avgTicket) })} icon="analytics" />
          )}
        </div>
      </div>
    );
  }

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
      <div className="flex flex-col gap-6" data-testid="profile-v2-forecast">
        {stopsLine}

        {/* Las cifras de un año a su ritmo, en columnas con su rótulo y una regla a la izquierda. */}
        {figures.length > 0 && (
          <section aria-labelledby="forecast-year" className="flex flex-col gap-3 border-t border-border/60 pt-5">
            <h4 id="forecast-year" className="font-mono text-xs uppercase tracking-wider text-text-muted">
              {t("book.v2.forecast.yearTitle")}
            </h4>
            <div className="grid gap-4 sm:grid-cols-3">
              {figures.map((figure) => (
                <div key={figure.key} className="flex flex-col gap-1 border-l border-border pl-4">
                  <span className="font-mono text-xs uppercase tracking-wider text-primary">{figure.eyebrow}</span>
                  <span className="text-2xl font-semibold tabular-nums text-text-primary">{figure.value}</span>
                  {figure.caption && <span className="text-xs text-text-muted">{figure.caption}</span>}
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="text-xs text-text-muted">{t(predictability.hint)}</p>
      </div>
    </InfoCard>
  );
}
