import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { MetricCard, goldCss } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import { LATE_AT, LEARNING_LATE_DAYS, LEARNING_LOST_DAYS, LOST_AT, SLIPPING_AT } from "@/features/customers/engine/rules";
import { CONDITION_HINT_KEYS, rhythmLabel } from "../bookModel";
import { ConditionBadge } from "../bookShared";
import type { Forecast, Predictability } from "../journey";
import type { BookRow } from "../types";

const DAY_MS = 86_400_000;
const SHORT_DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
/** Aire a la derecha de «perdido», para que un «hoy» muy pasado no quede pegado al borde. */
const TAIL = 1.12;
/** Por debajo de este porcentaje (o por encima de su espejo) la etiqueta se alinea al borde en vez de centrarse. */
const EDGE_PCT = 8;
/** Dos cortes más cerca que esto (en % del ancho) no caben lado a lado: el segundo baja a otra línea. */
const LABEL_GAP_PCT = 16;

const PREDICTABILITY: Readonly<Record<Predictability, { title: AppMessageKey; hint: AppMessageKey; variant: "positive" | "warning" | "neutral" }>> = {
  steady: { title: "book.v2.forecast.steady", hint: "book.v2.forecast.steadyHint", variant: "positive" },
  variable: { title: "book.v2.forecast.variable", hint: "book.v2.forecast.variableHint", variant: "warning" },
  unknown: { title: "book.v2.forecast.unknown", hint: "book.v2.forecast.unknownHint", variant: "neutral" },
};

interface Stop {
  key: string;
  label: string;
  /** Días desde su última visita en que empieza el tramo. */
  day: number;
  color: string;
}

/**
 * «Su ritmo y lo que viene» en una sola gráfica a escala: de su última visita a «perdido», los tramos del ritmo en la
 * escala dorada (a tiempo, le toca, tarde, se está yendo) y el rojo, con hoy marcado encima y, si tiene, su próxima
 * cita. Debajo de cada corte, cuándo cae; el siguiente que viene dice cuánto falta. Es lo que antes eran dos tarjetas
 * —el medidor de «Cómo va con su ritmo» y la línea de «Cuándo se le espera»—: salen de las mismas reglas.
 */
export function RhythmForecast({ row, forecast, now, nameOf, className }: { row: BookRow; forecast: Forecast; now: Date; nameOf: (id: string | null) => string | null; className?: string }) {
  const t = useAppT();
  const { formatDate, formatNumber, formatRelativeTime } = useLocale();
  const { state } = row;
  const rhythm = state.rhythmDays;
  const rhythmText = rhythm === null ? t("book.rhythm.none") : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });
  const predictability = PREDICTABILITY[forecast.predictability];

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 id="rhythm-forecast" className="flex items-center gap-inline text-sm font-semibold text-text-primary">
        <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
        {t("book.v2.rhythmForecast.title")}
      </h3>
      <Badge variant={predictability.variant} title={t(predictability.hint)}>
        {t(predictability.title)}
      </Badge>
    </div>
  );
  const shell = (children: React.ReactNode) => (
    <section className={cn("flex min-w-0 flex-col gap-5 rounded-2xl border border-border/60 bg-surface p-card shadow-card", className)} aria-labelledby="rhythm-forecast" data-testid="profile-v2-forecast">
      {header}
      {children}
    </section>
  );

  if (!state.lastVisitAt || !state.condition) return shell(<p className="text-sm text-text-secondary">{t("book.v2.forecast.empty")}</p>);

  const last = new Date(state.lastVisitAt).getTime();
  const today = Math.max(0, Math.round((now.getTime() - last) / DAY_MS));
  const stops: Stop[] =
    rhythm === null
      ? [
          { key: "ok", label: t("book.v2.moment.zoneOnTime"), day: 0, color: goldCss(1) },
          { key: "late", label: t("book.v2.moment.stopLate"), day: LEARNING_LATE_DAYS, color: goldCss(2) },
          { key: "lost", label: t("book.v2.moment.stopLost"), day: LEARNING_LOST_DAYS, color: "var(--color-negative)" },
        ]
      : [
          { key: "ok", label: t("book.v2.moment.zoneOnTime"), day: 0, color: goldCss(1) },
          { key: "due", label: t("book.v2.moment.stopDue"), day: rhythm, color: goldCss(0) },
          { key: "late", label: t("book.v2.moment.stopLate"), day: Math.round(rhythm * LATE_AT), color: goldCss(2) },
          { key: "slipping", label: t("book.v2.rhythmForecast.slipping"), day: Math.round(rhythm * SLIPPING_AT), color: goldCss(3) },
          { key: "lost", label: t("book.v2.moment.stopLost"), day: Math.round(rhythm * LOST_AT), color: "var(--color-negative)" },
        ];
  const next = state.nextAppointment;
  const bookedDay = next ? Math.round((new Date(next.start).getTime() - last) / DAY_MS) : null;
  const end = Math.max(stops[stops.length - 1].day * TAIL, today * 1.05, (bookedDay ?? 0) * 1.05);
  const pct = (day: number) => Math.min(100, (day / end) * 100);
  const dateOf = (day: number) => formatDate(new Date(last + day * DAY_MS), SHORT_DATE);
  const upcoming = stops.find((stop) => stop.day > today);
  // Cada etiqueta en la primera línea, salvo que choque con la anterior de esa línea: entonces baja a la segunda.
  const labelRows = (() => {
    const lastInRow = [0, -Infinity];
    return stops.slice(1).map((stop) => {
      const at = pct(stop.day);
      const row = at - lastInRow[0] >= LABEL_GAP_PCT ? 0 : 1;
      lastInRow[row] = at;
      return row;
    });
  })();
  const twoRows = labelRows.includes(1);
  const align = (value: number) => (value < EDGE_PCT ? "left-0 text-left" : value > 100 - EDGE_PCT ? "right-0 text-right" : "-translate-x-1/2 text-center");

  return shell(
    <>
      {/* Dónde está hoy: el número grande, su condición y su ritmo, en una línea. */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <p className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold tracking-tight tabular-nums text-text-primary">{t("book.v2.moment.daysValue", { count: today })}</span>
          <span className="text-sm text-text-muted">{t("book.v2.moment.sinceLast")}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ConditionBadge kind={state.condition.kind} />
          <span className="text-sm text-text-secondary">{rhythmText}</span>
        </div>
      </div>

      {/* La gráfica: los tramos a escala, hoy encima y cada corte con su fecha debajo. */}
      <div role="img" aria-label={t("book.v2.moment.meterLabel", { days: formatNumber(today), rhythm: rhythmText })} data-testid="profile-v2-meter">
        <div className="relative h-7">
          <span className="absolute bottom-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-text-primary px-2 py-0.5 text-xs font-semibold text-surface" style={{ left: `${pct(today)}%` }}>
            {t("book.v2.moment.today")}
          </span>
        </div>
        <div className="relative">
          <div className="flex h-2.5 overflow-hidden rounded-full">
            {stops.map((stop, index) => (
              <span key={stop.key} className="h-full" style={{ width: `${pct(stops[index + 1]?.day ?? end) - pct(stop.day)}%`, backgroundColor: stop.color }} />
            ))}
          </div>
          {stops.slice(1).map((stop) => (
            <span key={stop.key} aria-hidden className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-surface" style={{ left: `${pct(stop.day)}%` }} />
          ))}
          {bookedDay !== null && <span aria-hidden className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-surface bg-primary" style={{ left: `${pct(bookedDay)}%` }} />}
          <span aria-hidden className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-text-primary shadow-sm" style={{ left: `${pct(today)}%` }} />
        </div>
        <ol className={cn("relative mt-2", twoRows ? "h-20" : "h-10")}>
          <li className={cn("absolute flex flex-col leading-tight", align(0))} style={{ left: "0%" }}>
            <span className="text-xs text-text-secondary">{t("book.v2.rhythmForecast.lastVisit")}</span>
            <span className="text-xs tabular-nums text-text-muted">{dateOf(0)}</span>
          </li>
          {stops.slice(1).map((stop, index) => {
            const isNext = stop.key === upcoming?.key;
            const relative = formatRelativeTime(stop.day - today, "day");
            return (
              <li key={stop.key} className={cn("absolute flex flex-col whitespace-nowrap leading-tight", labelRows[index] === 1 ? "top-10" : "top-0", align(pct(stop.day)))} style={pct(stop.day) > 100 - EDGE_PCT ? undefined : { left: `${pct(stop.day)}%` }}>
                <span className={cn("text-xs", isNext ? "font-semibold text-text-primary" : stop.key === "lost" ? "text-status-negative" : "text-text-secondary")}>{stop.label}</span>
                <span className={cn("text-xs tabular-nums", isNext ? "text-primary" : "text-text-muted")}>{isNext ? relative : dateOf(stop.day)}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="text-xs text-text-muted">
        {[
          t(CONDITION_HINT_KEYS[state.condition.kind]),
          next ? t("book.v2.rhythmForecast.booked", { date: formatDate(new Date(next.start), SHORT_DATE), barber: nameOf(next.barberId) ?? t("book.v2.journey.someone") }) : null,
          t(predictability.hint),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
    </>
  );
}

/** Un año a su ritmo: cuántas visitas haría y, con permiso de dinero, cuánto dejaría con su ticket. */
export function ForecastYearCard({ forecast, avgTicket, showMoney, formatMoney, className }: { forecast: Forecast; avgTicket: number | null; showMoney: boolean; formatMoney: (value: number) => string; className?: string }) {
  const t = useAppT();
  const visits = forecast.visitsPerYear;
  const money = visits !== null && showMoney && avgTicket !== null ? formatMoney(visits * avgTicket) : null;
  return (
    <MetricCard
      className={className}
      label={t("book.v2.forecast.yearTitle")}
      value={visits === null ? "—" : t("book.v2.forecast.yearVisitsValue", { count: visits })}
      caption={money ? t("book.v2.forecast.yearMoneyCaption", { amount: money }) : t("book.v2.forecast.yearVisitsHint")}
      icon="calendar"
    />
  );
}
