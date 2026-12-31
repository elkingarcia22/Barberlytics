import * as React from "react";
import { addDays, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek } from "date-fns";
import { formatLongDate } from "@/lib/formatLongDate";
import type { Locale } from "date-fns";
import { cn, capitalize } from "@/lib/utils";
import { useLocale, useT } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { TriangleAlert } from "@/icons/glyphs/TriangleAlert";
import { Progress } from "@/components/ui/progress";

/**
 * MONTH OCCUPANCY GRID
 *
 * El mes de un barbero (o del equipo) día por día: cuánta de su jornada
 * está reservada, con el porcentaje en grande, la barra que lo dibuja y
 * cuántas citas hay. Un día sin jornada se atenúa y lo dice. Cada día es un
 * botón: tocarlo lleva a ese día en la rejilla.
 *
 * La semana empieza en lunes y los nombres de los días salen del idioma
 * activo, no de una lista escrita a mano.
 */

export interface MonthOccupancyDay {
  date: Date;
  /** 0–1 de la jornada reservada; `null` si no trabaja ese día. */
  occupancy: number | null;
  /** Cuántas citas lleva el día. */
  count: number;
  /** Una marca pequeña junto al número del día (p. ej. «día pesado»); va fuera del botón, con su propio tooltip. */
  marker?: React.ReactNode;
  /** El día pide atención: el porcentaje va en rojo con su icono. */
  alert?: boolean;
  /**
   * Otra cifra en lugar del porcentaje reservado: cuántas citas cumplen un filtro («12», «de 48»), cuánto queda libre…
   * `share` (0–1) es la barra (`null`, sin ella), `spoken` lo que se lee en voz alta y `empty` la atenúa.
   */
  figure?: { value: string; caption?: string; share: number | null; spoken: string; empty?: boolean };
}

export interface MonthOccupancyGridProps {
  month: Date;
  days: readonly MonthOccupancyDay[];
  selected?: Date | null;
  onSelectDay?: (date: Date) => void;
  today?: Date;
  locale?: Locale;
  /** Llena el alto que le dé su contenedor (una columna flex): las semanas se lo reparten. */
  fill?: boolean;
  /** Va de borde a borde de la pantalla: sin caja, solo con sus líneas. */
  edgeToEdge?: boolean;
  className?: string;
}

/** Con más de esto la barra avisa: el día está casi lleno. */
const BUSY_FROM = 0.8;

/** En un teléfono, los datos del día van en una ficha separada de las líneas; en ancho, sueltos bajo el número. */
const TILE = "flex w-full flex-col gap-1.5 [@container(max-width:30rem)]:flex-1 [@container(max-width:30rem)]:items-center [@container(max-width:30rem)]:justify-center [@container(max-width:30rem)]:rounded-md [@container(max-width:30rem)]:px-1.5 [@container(max-width:30rem)]:py-1";
const BAR = "h-1.5 [@container(max-width:30rem)]:h-1";
const CAPTION = "whitespace-nowrap text-xs text-text-muted [@container(max-width:30rem)]:text-micro [@container(max-width:30rem)]:text-text-secondary";
/** Cuanto más lleno, más intensa la ficha: el mes se lee de un vistazo. Solo lo reservado avisa en naranja; contar un filtro, no. */
const tileTone = (share: number, warns = true): string => (warns && share >= BUSY_FROM ? "[@container(max-width:30rem)]:bg-warning/20" : share >= 0.6 ? "[@container(max-width:30rem)]:bg-primary/25" : share >= 0.4 ? "[@container(max-width:30rem)]:bg-primary/15" : "[@container(max-width:30rem)]:bg-primary/5");

export function MonthOccupancyGrid({ month, days, selected, onSelectDay, today, locale, fill = false, edgeToEdge = false, className }: MonthOccupancyGridProps) {
  const t = useT();
  const { locale: activeLocale, formatNumber, weekStartsOn = 1 } = useLocale();
  const dateLocale = locale ?? calendarLocale(activeLocale);
  const todayDate = React.useMemo(() => today ?? new Date(), [today]);

  // Solo las semanas que tocan el mes: una fila entera del siguiente le quitaba alto a las demás.
  const gridDays = React.useMemo(() => eachDayOfInterval({ start: startOfWeek(startOfMonth(month), { weekStartsOn }), end: endOfWeek(endOfMonth(month), { weekStartsOn }) }), [month, weekStartsOn]);
  const labels = React.useMemo(() => {
    const reference = startOfWeek(new Date(2024, 0, 1), { weekStartsOn });
    return Array.from({ length: 7 }, (_, index) => capitalize(format(addDays(reference, index), "EEE", { locale: dateLocale })));
  }, [dateLocale, weekStartsOn]);
  const byDay = React.useMemo(() => new Map(days.map((day) => [format(day.date, "yyyy-MM-dd"), day])), [days]);

  return (
    // Un contenedor medido no tiene ancho propio: sin el natural, dentro de una caja que se ajusta al contenido se aplastaba.
    <div role="grid" aria-label={t("schedule.monthGrid")} className={cn("overflow-hidden border-border bg-surface", edgeToEdge ? "border-t" : "rounded-xl border", fill && "flex flex-[1_0_auto] flex-col", "[container-type:inline-size] [contain-intrinsic-inline-size:40rem]", className)}>
      <div role="row" className="grid grid-cols-7 border-b border-border bg-surface-subtle">
        {labels.map((label) => (
          <div key={label} role="columnheader" className="px-2 py-2 text-center text-xs font-semibold text-text-secondary [@container(max-width:30rem)]:px-0">
            {label}
          </div>
        ))}
      </div>
      {Array.from({ length: gridDays.length / 7 }, (_, week) => (
        <div key={week} role="row" className={cn("grid grid-cols-7", fill && "flex-1")}>
          {gridDays.slice(week * 7, week * 7 + 7).map((date) => {
            const info = byDay.get(format(date, "yyyy-MM-dd"));
            const outside = !isSameMonth(date, month);
            const isToday = isSameDay(date, todayDate);
            const isSelected = selected ? isSameDay(date, selected) : false;
            const percent = info?.occupancy === null || info?.occupancy === undefined ? null : Math.round(info.occupancy * 100);
            const countLabel = info ? (info.count === 0 ? t("schedule.noAppointments") : t("schedule.appointments", { count: info.count })) : "";
            const figure = outside ? undefined : info?.figure;
            const label = figure
              ? `${capitalize(formatLongDate(date, "EEEE d 'de' MMMM", { locale: dateLocale }))}, ${figure.spoken}${info?.alert ? `, ${t("schedule.alertDay")}` : ""}`
              : `${capitalize(formatLongDate(date, "EEEE d 'de' MMMM", { locale: dateLocale }))}${percent === null ? `, ${t("schedule.notWorking")}` : `, ${t("schedule.occupancy")} ${percent}%`}${countLabel ? `, ${countLabel}` : ""}${info?.alert ? `, ${t("schedule.alertDay")}` : ""}`;
            return (
              <div key={date.toISOString()} role="gridcell" className={cn("relative border-b border-r border-border p-1 last:border-r-0 [@container(max-width:30rem)]:p-0.5", fill && "flex")}>
                <button
                  type="button"
                  aria-label={label}
                  aria-pressed={isSelected}
                  disabled={outside}
                  onClick={() => onSelectDay?.(date)}
                  className={cn(
                    "flex w-full flex-col gap-1.5 rounded-lg p-2 text-left",
                    fill ? "min-w-0 flex-1" : "min-h-[6.5rem] [@container(max-width:30rem)]:min-h-16",
                    // Nada toca las líneas (la ficha se separa 4 y sus datos van otros 6 hacia dentro).
                    // En un teléfono la celda mide unos 48 px: caben el día y cuánto está lleno. Las citas las dice el panel del día y la
                    // etiqueta del botón; un día sin jornada va atenuado.
                    "[@container(max-width:30rem)]:items-center [@container(max-width:30rem)]:gap-1 [@container(max-width:30rem)]:px-0.5 [@container(max-width:30rem)]:py-1.5 [@container(max-width:30rem)]:text-center",
                    "transition-colors duration-fast ease-out-expo motion-reduce:transition-none",
                    !outside && info && percent === null && !figure && "[@container(max-width:30rem)]:opacity-50",
                    outside ? "cursor-default opacity-30" : "hover:bg-surface-subtle",
                    isSelected && "bg-primary/10 ring-1 ring-primary/40",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums [@container(max-width:30rem)]:size-5",
                      isToday ? "bg-primary font-semibold text-primary-foreground" : "text-text-secondary"
                    )}
                  >
                    {format(date, "d")}
                  </span>
                  {figure ? (
                    <span className={cn(TILE, figure.empty ? null : tileTone(figure.share ?? 0, false))}>
                      <span className={cn("text-lg font-semibold tabular-nums leading-none [@container(max-width:30rem)]:text-sm", figure.empty ? "font-normal text-text-muted" : "text-text-primary")}>{figure.value}</span>
                      {figure.share !== null && !figure.empty && <Progress value={Math.round(figure.share * 100)} aria-hidden="true" className={BAR} />}
                      {figure.caption && <span className={CAPTION}>{figure.caption}</span>}
                    </span>
                  ) : !outside && info && (
                    percent === null ? (
                      <span className="text-xs text-text-muted [@container(max-width:30rem)]:hidden">{t("schedule.notWorking")}</span>
                    ) : (
                      <span className={cn(TILE, info.alert ? "[@container(max-width:30rem)]:bg-destructive/10" : tileTone(percent / 100))}>
                        <span className={cn("inline-flex items-center gap-1 text-lg font-semibold tabular-nums leading-none [@container(max-width:30rem)]:text-sm", info.alert ? "text-destructive" : percent >= BUSY_FROM * 100 ? "text-warning" : "text-text-primary")}>
                          {formatNumber(percent)}%
                          {info.alert && <TriangleAlert className="size-4 [@container(max-width:30rem)]:hidden" aria-hidden="true" />}
                        </span>
                        <Progress value={percent} aria-hidden="true" className={BAR} />
                        <span className={cn(CAPTION, fill ? "[@container(max-width:22rem)]:hidden" : "[@container(max-width:30rem)]:hidden")}>{countLabel}</span>
                      </span>
                    )
                  )}
                </button>
                {!outside && info?.marker && <span className="absolute right-2 top-2 [@container(max-width:30rem)]:right-1 [@container(max-width:30rem)]:top-1">{info.marker}</span>}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
