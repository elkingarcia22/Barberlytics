import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { goldCss } from "@/components/charts";
import { Badge } from "@/components/ui/badge";
import {
  LATE_AT,
  LEARNING_LATE_DAYS,
  LEARNING_LOST_DAYS,
  LOST_AT,
  SLIPPING_AT,
} from "@/features/customers/engine/rules";
import { CONDITION_HINT_KEYS, rhythmLabel } from "../bookModel";
import { ConditionBadge } from "../bookShared";
import type { Forecast, Predictability } from "../journey";
import type { BookRow } from "../types";
import { FieldAction } from "./profileActions";
import { PROFILE_SECTIONS, useProfileActions } from "./profileActionsModel";

const DAY_MS = 86_400_000;
const SHORT_DATE: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
};
/** Aire a la derecha de «perdido», para que un «hoy» muy pasado no quede pegado al borde. */
const TAIL = 1.12;
/** Por debajo de este porcentaje (o por encima de su espejo) la etiqueta se alinea al borde en vez de centrarse. */
const EDGE_PCT = 8;
/** Lo que necesita una etiqueta («Última visita», «25 de nov») para no chocar con la de al lado, en píxeles. */
const LABEL_GAP_PX = 92;
/** Por debajo de este ancho las etiquetas no caben colgadas de la barra y van como lista debajo. */
const COMPACT_WIDTH = 520;
/** Ancho supuesto antes de medir la gráfica. */
const FALLBACK_WIDTH = 900;

const PREDICTABILITY: Readonly<
  Record<
    Predictability,
    {
      title: AppMessageKey;
      hint: AppMessageKey;
      variant: "positive" | "warning" | "neutral";
    }
  >
> = {
  steady: {
    title: "book.v2.forecast.steady",
    hint: "book.v2.forecast.steadyHint",
    variant: "positive",
  },
  variable: {
    title: "book.v2.forecast.variable",
    hint: "book.v2.forecast.variableHint",
    variant: "warning",
  },
  unknown: {
    title: "book.v2.forecast.unknown",
    hint: "book.v2.forecast.unknownHint",
    variant: "neutral",
  },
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
export function RhythmForecast({
  row,
  forecast,
  now,
  nameOf,
  avgTicket,
  showMoney,
  formatMoney,
  className,
}: {
  row: BookRow;
  forecast: Forecast;
  now: Date;
  nameOf: (id: string | null) => string | null;
  avgTicket: number | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  className?: string;
}) {
  const t = useAppT();
  const act = useProfileActions();
  const { formatDate, formatNumber, formatRelativeTime } = useLocale();
  const { state } = row;
  const rhythm = state.rhythmDays;
  const rhythmText =
    rhythm === null
      ? t("book.rhythm.none")
      : t(rhythmLabel(rhythm).key, { count: rhythmLabel(rhythm).count });
  const predictability = PREDICTABILITY[forecast.predictability];
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = React.useState(FALLBACK_WIDTH);
  React.useEffect(() => {
    const node = trackRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) =>
      setTrackWidth(entry.contentRect.width || FALLBACK_WIDTH),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const yearVisits = forecast.visitsPerYear;
  const yearMoney =
    yearVisits !== null && showMoney && avgTicket !== null
      ? formatMoney(yearVisits * avgTicket)
      : null;

  const header = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* El chip de qué tan predecible es va pegado al título: lo califica a él; a la derecha, solo la acción. */}
      <div className="flex flex-wrap items-center gap-2">
        <h3 id="rhythm-forecast" className="flex items-center gap-inline text-sm font-semibold text-text-primary">
          <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
          {t("book.v2.rhythmForecast.title")}
        </h3>
        <Badge variant={predictability.variant} title={t(predictability.hint)}>
          {t(predictability.title)}
        </Badge>
      </div>
      {/* Su ritmo visita a visita, con los días y franjas en que viene, está en Métricas. */}
      <FieldAction label={t("book.act.seeRhythm")} onClick={() => act.openTab("metricas", PROFILE_SECTIONS.rhythm)} testId="profile-rhythm-see" />
    </div>
  );
  const shell = (children: React.ReactNode) => (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-5 rounded-2xl border border-border/60 bg-surface p-card shadow-card",
        className,
      )}
      aria-labelledby="rhythm-forecast"
      data-testid="profile-v2-forecast"
    >
      {header}
      {children}
    </section>
  );

  if (!state.lastVisitAt || !state.condition)
    return shell(
      <p className="text-sm text-text-secondary">
        {t("book.v2.forecast.empty")}
      </p>,
    );

  const last = new Date(state.lastVisitAt).getTime();
  const today = Math.max(0, Math.round((now.getTime() - last) / DAY_MS));
  const stops: Stop[] =
    rhythm === null
      ? [
          {
            key: "ok",
            label: t("book.v2.moment.zoneOnTime"),
            day: 0,
            color: goldCss(1),
          },
          {
            key: "late",
            label: t("book.v2.moment.stopLate"),
            day: LEARNING_LATE_DAYS,
            color: goldCss(2),
          },
          {
            key: "lost",
            label: t("book.v2.moment.stopLost"),
            day: LEARNING_LOST_DAYS,
            color: "var(--color-negative)",
          },
        ]
      : [
          {
            key: "ok",
            label: t("book.v2.moment.zoneOnTime"),
            day: 0,
            color: goldCss(1),
          },
          {
            key: "due",
            label: t("book.v2.moment.stopDue"),
            day: rhythm,
            color: goldCss(0),
          },
          {
            key: "late",
            label: t("book.v2.moment.stopLate"),
            day: Math.round(rhythm * LATE_AT),
            color: goldCss(2),
          },
          {
            key: "slipping",
            label: t("book.v2.rhythmForecast.slipping"),
            day: Math.round(rhythm * SLIPPING_AT),
            color: goldCss(3),
          },
          {
            key: "lost",
            label: t("book.v2.moment.stopLost"),
            day: Math.round(rhythm * LOST_AT),
            color: "var(--color-negative)",
          },
        ];
  const next = state.nextAppointment;
  const bookedDay = next
    ? Math.round((new Date(next.start).getTime() - last) / DAY_MS)
    : null;
  const end = Math.max(
    stops[stops.length - 1].day * TAIL,
    today * 1.05,
    (bookedDay ?? 0) * 1.05,
  );
  const pct = (day: number) => Math.min(100, (day / end) * 100);
  const dateOf = (day: number) =>
    formatDate(new Date(last + day * DAY_MS), SHORT_DATE);
  const upcoming = stops.find((stop) => stop.day > today);
  // Cada etiqueta en la primera línea, salvo que choque con la anterior de esa línea: entonces baja a la segunda.
  const labelRows = (() => {
    const gap = (LABEL_GAP_PX / trackWidth) * 100;
    // «Última visita» ocupa el arranque de la primera línea.
    const lastInRow = [0, -Infinity];
    return stops.slice(1).map((stop) => {
      const at = pct(stop.day);
      const row =
        at - lastInRow[0] >= gap ? 0 : at - lastInRow[1] >= gap ? 1 : 0;
      lastInRow[row] = at;
      return row;
    });
  })();
  const twoRows = labelRows.includes(1);
  // Cada etiqueta cuelga de su corte con una línea: centrada bajo él, o hacia dentro si está pegada a un borde.
  const align = (value: number) =>
    value < EDGE_PCT
      ? "items-start text-left"
      : value > 100 - EDGE_PCT
        ? "-translate-x-full items-end text-right"
        : "-translate-x-1/2 items-center text-center";

  return shell(
    <>
      {/* Dónde está hoy: el número grande, su condición y su ritmo, en una línea. */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold tracking-tight tabular-nums text-text-primary">
            {t("book.v2.moment.daysValue", { count: today })}
          </span>
          <span className="text-sm text-text-muted">
            {t("book.v2.moment.sinceLast")}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ConditionBadge kind={state.condition.kind} />
          <span className="text-sm text-text-secondary">{rhythmText}</span>
        </div>
        {/* Lo que daría un año a su ritmo: es parte de «lo que viene», así que va aquí y no en una tarjeta aparte. */}
        {yearVisits !== null && (
          <p className="flex items-baseline gap-2 sm:ml-auto sm:border-l sm:border-border/60 sm:pl-6">
            <span className="text-lg font-bold tabular-nums text-text-primary">
              {t("book.v2.forecast.yearVisitsValue", { count: yearVisits })}
            </span>
            <span className="text-sm text-text-muted">
              {yearMoney
                ? t("book.v2.rhythmForecast.yearWithMoney", {
                    amount: yearMoney,
                  })
                : t("book.v2.rhythmForecast.year")}
            </span>
          </p>
        )}
      </div>

      {/* La gráfica: los tramos a escala, hoy encima y cada corte con su fecha debajo. */}
      <div
        ref={trackRef}
        role="img"
        aria-label={t("book.v2.moment.meterLabel", {
          days: formatNumber(today),
          rhythm: rhythmText,
        })}
        data-testid="profile-v2-meter"
      >
        <div className="relative h-7">
          <span
            className="absolute bottom-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-text-primary px-2 py-0.5 text-xs font-semibold text-surface"
            style={{ left: `${pct(today)}%` }}
          >
            {t("book.v2.moment.today")}
          </span>
        </div>
        <div className="relative">
          <div className="flex h-2.5 overflow-hidden rounded-full">
            {stops.map((stop, index) => (
              <span
                key={stop.key}
                className="h-full"
                style={{
                  width: `${pct(stops[index + 1]?.day ?? end) - pct(stop.day)}%`,
                  backgroundColor: stop.color,
                }}
              />
            ))}
          </div>
          {stops.slice(1).map((stop) => (
            <span
              key={stop.key}
              aria-hidden
              className="absolute top-1/2 h-4 w-px -translate-y-1/2 bg-surface"
              style={{ left: `${pct(stop.day)}%` }}
            />
          ))}
          {bookedDay !== null && (
            <span
              aria-hidden
              className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-surface bg-primary"
              style={{ left: `${pct(bookedDay)}%` }}
            />
          )}
          <span
            aria-hidden
            className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-text-primary shadow-sm"
            style={{ left: `${pct(today)}%` }}
          />
        </div>
        {trackWidth < COMPACT_WIDTH ? (
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
            {stops.slice(1).map((stop) => {
              const isNext = stop.key === upcoming?.key;
              return (
                <li
                  key={stop.key}
                  className="flex items-start gap-1.5 leading-tight"
                >
                  <span
                    aria-hidden
                    className="mt-1 size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: stop.color }}
                  />
                  <span className="flex flex-col">
                    <span
                      className={cn(
                        "text-xs",
                        isNext
                          ? "font-semibold text-text-primary"
                          : stop.key === "lost"
                            ? "text-status-negative"
                            : "text-text-secondary",
                      )}
                    >
                      {stop.label}
                    </span>
                    <span
                      className={cn(
                        "text-xs tabular-nums",
                        isNext ? "text-primary" : "text-text-muted",
                      )}
                    >
                      {isNext
                        ? formatRelativeTime(stop.day - today, "day")
                        : dateOf(stop.day)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <ol className={cn("relative", twoRows ? "h-20" : "h-11")}>
            <li
              className={cn("absolute flex flex-col leading-tight", align(0))}
              style={{ left: "0%" }}
            >
              <span aria-hidden className="mb-1 h-2 w-px bg-border-strong" />
              <span className="text-xs text-text-secondary">
                {t("book.v2.rhythmForecast.lastVisit")}
              </span>
              <span className="text-xs tabular-nums text-text-muted">
                {dateOf(0)}
              </span>
            </li>
            {stops.slice(1).map((stop, index) => {
              const isNext = stop.key === upcoming?.key;
              const relative = formatRelativeTime(stop.day - today, "day");
              const at = pct(stop.day);
              return (
                <li
                  key={stop.key}
                  className={cn(
                    "absolute flex flex-col whitespace-nowrap leading-tight",
                    align(at),
                  )}
                  style={{ left: `${at}%` }}
                >
                  {/* La línea que la ata a su corte: más larga si la etiqueta bajó de línea para no chocar. */}
                  <span
                    aria-hidden
                    className={cn(
                      "mb-1 w-px",
                      labelRows[index] === 1 ? "h-11" : "h-2",
                      isNext
                        ? "bg-primary"
                        : stop.key === "lost"
                          ? "bg-status-negative"
                          : "bg-border-strong",
                    )}
                  />
                  <span
                    className={cn(
                      "text-xs",
                      isNext
                        ? "font-semibold text-text-primary"
                        : stop.key === "lost"
                          ? "text-status-negative"
                          : "text-text-secondary",
                    )}
                  >
                    {stop.label}
                  </span>
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      isNext ? "text-primary" : "text-text-muted",
                    )}
                  >
                    {isNext ? relative : dateOf(stop.day)}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <p className="text-xs text-text-muted">
        {[
          t(CONDITION_HINT_KEYS[state.condition.kind]),
          next
            ? t("book.v2.rhythmForecast.booked", {
                date: formatDate(new Date(next.start), SHORT_DATE),
                barber: nameOf(next.barberId) ?? t("book.v2.journey.someone"),
              })
            : null,
          t(predictability.hint),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
    </>,
  );
}
