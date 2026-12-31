import * as React from "react";
import { addDays, format, isSameDay, isSameMonth, startOfDay } from "date-fns";
import { formatLongDate } from "@/lib/formatLongDate";
import type { Locale } from "date-fns";
import { ChevronLeft } from "@/icons/glyphs/ChevronLeft";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { cn, capitalize } from "@/lib/utils";
import { moveInRadioGroup } from "@/lib/radioGroupKeys";
import { useLocale, useT } from "@/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { atMinutes, formatClock, minutesOfDay, slotMinutes } from "./scheduleUtils";
import { Text } from "@/components/typography";

/**
 * TIME SLOT PICKER
 *
 * Elegir cuándo: una tira de días para la fecha y, debajo, las horas
 * repartidas en mañana, tarde y noche como chips. Es el selector de
 * «Fecha & Hora» al crear una cita: se ve el día y la hora de una vez, sin
 * abrir un calendario y luego un reloj.
 *
 * Las horas que no sirven —fuera del horario del barbero, ya ocupadas— se
 * apagan con `isSlotDisabled`; el componente no sabe por qué, solo las pinta.
 */

export interface TimeSlotPickerProps {
  value: Date | null;
  onChange: (date: Date) => void;
  /** Primer día de la tira; por defecto, hoy. */
  startDate?: Date;
  /** Cuántos días se pueden recorrer hacia delante. */
  daysCount?: number;
  /** Primera y última hora ofrecidas (la última exclusiva). */
  startHour?: number;
  endHour?: number;
  slotMinutes?: number;
  isSlotDisabled?: (date: Date) => boolean;
  /** Día marcado en la tira, controlado desde fuera (para pedir la disponibilidad de ese día). */
  day?: Date;
  onDayChange?: (day: Date) => void;
  /** Días que no se pueden elegir (cerrado, sin barberos). */
  isDayDisabled?: (day: Date) => boolean;
  /** Solo las horas libres, sin las tachadas: lo que ve un cliente, no recepción. */
  hideUnavailable?: boolean;
  /**
   * Lo que se ve cuando el día no tiene ninguna hora libre (con `hideUnavailable`),
   * en lugar de una franja vacía tras otra: el porqué y qué hacer.
   */
  emptyDay?: React.ReactNode;
  /** Mientras llegan las horas del día, chips de carga. */
  loading?: boolean;
  /** `lg` agranda días y horas para el dedo: tablet o kiosco. */
  size?: "default" | "lg";
  locale?: Locale;
  className?: string;
}

const LOADING_CHIPS = 8;

const DEFAULT_DAYS = 28;
const VISIBLE_DAYS = 7;
const DEFAULT_START_HOUR = 8;
const DEFAULT_END_HOUR = 24;
const DEFAULT_STEP = 30;
/** Dónde empieza la tarde y la noche, en horas. */
const AFTERNOON_FROM = 12;
const EVENING_FROM = 18;

export function TimeSlotPicker({
  value,
  onChange,
  startDate,
  daysCount = DEFAULT_DAYS,
  startHour = DEFAULT_START_HOUR,
  endHour = DEFAULT_END_HOUR,
  slotMinutes: step = DEFAULT_STEP,
  isSlotDisabled,
  day: controlledDay,
  onDayChange,
  isDayDisabled,
  hideUnavailable = false,
  emptyDay,
  loading = false,
  size = "default",
  locale,
  className,
}: TimeSlotPickerProps) {
  const t = useT();
  const { locale: activeLocale, current } = useLocale();
  const dateLocale = locale ?? calendarLocale(activeLocale);
  const first = React.useMemo(() => startOfDay(startDate ?? new Date()), [startDate]);
  const days = React.useMemo(() => Array.from({ length: daysCount }, (_, index) => addDays(first, index)), [first, daysCount]);
  const [ownDay, setOwnDay] = React.useState<Date>(() => (value ? startOfDay(value) : first));
  const day = controlledDay ? startOfDay(controlledDay) : ownDay;
  const setDay = (next: Date) => {
    setOwnDay(next);
    onDayChange?.(next);
  };
  const isLarge = size === "lg";
  const [page, setPage] = React.useState(() => Math.floor(Math.max(0, days.findIndex((item) => isSameDay(item, day))) / VISIBLE_DAYS));
  const pages = Math.ceil(days.length / VISIBLE_DAYS);
  const visible = days.slice(page * VISIBLE_DAYS, page * VISIBLE_DAYS + VISIBLE_DAYS);

  const slots = React.useMemo(() => slotMinutes(startHour, endHour, step), [startHour, endHour, step]);
  const groups = [
    { id: "morning", label: t("schedule.morning"), slots: slots.filter((minute) => minute < AFTERNOON_FROM * 60) },
    { id: "afternoon", label: t("schedule.afternoon"), slots: slots.filter((minute) => minute >= AFTERNOON_FROM * 60 && minute < EVENING_FROM * 60) },
    { id: "evening", label: t("schedule.evening"), slots: slots.filter((minute) => minute >= EVENING_FROM * 60) },
  ].filter((group) => group.slots.length > 0);
  const isDayEmpty = emptyDay !== undefined && hideUnavailable && !slots.some((minute) => !isSlotDisabled?.(atMinutes(day, minute)));

  const monthLabel = capitalize(format(visible[0] ?? day, "LLLL yyyy", { locale: dateLocale }));
  const monthMixed = visible.length > 0 && !isSameMonth(visible[0], visible[visible.length - 1]);
  const selectedMinute = value && isSameDay(value, day) ? minutesOfDay(value) : null;
  // Tab entra a cada grupo por la opción elegida, o por la primera libre si no hay ninguna.
  const firstOpenDay = visible.find((item) => !isDayDisabled?.(item));
  const firstOpenMinute = slots.find((minute) => !isSlotDisabled?.(atMinutes(day, minute)));

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-text-primary">
            {monthLabel}
            {monthMixed && ` – ${capitalize(format(visible[visible.length - 1], "LLLL", { locale: dateLocale }))}`}
          </span>
          <div className="flex items-center gap-1">
            <Button type="button" variant="outline" size="icon-sm" aria-label={t("schedule.previousWeek")} disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>
              <ChevronLeft />
            </Button>
            <Button type="button" variant="outline" size="icon-sm" aria-label={t("schedule.nextWeek")} disabled={page >= pages - 1} onClick={() => setPage((current) => Math.min(pages - 1, current + 1))}>
              <ChevronRight />
            </Button>
          </div>
        </div>
        <div role="radiogroup" aria-label={t("schedule.pickDay")} onKeyDown={moveInRadioGroup} className="grid grid-cols-7 gap-1.5">
          {visible.map((item) => {
            const active = isSameDay(item, day);
            const dayDisabled = Boolean(isDayDisabled?.(item));
            return (
              <button
                key={item.toISOString()}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active || (!visible.some((other) => isSameDay(other, day)) && item === firstOpenDay) ? 0 : -1}
                disabled={dayDisabled}
                aria-label={capitalize(formatLongDate(item, "EEEE d 'de' MMMM", { locale: dateLocale }))}
                onClick={() => setDay(item)}
                className={cn(
                  // Ya mide más de 44 de alto; con siete por fila la zona invisible pisaría al día de al lado.
                  "flex flex-col items-center gap-0.5 rounded-lg border px-1 pointer-coarse:after:content-none",
                  isLarge ? "py-3" : "py-2",
                  "transition-colors duration-fast ease-out-expo motion-reduce:transition-none",
                  active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-text-secondary hover:bg-surface-subtle",
                  dayDisabled && "cursor-not-allowed opacity-40 hover:bg-surface",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                )}
              >
                <span className="text-xs">{format(item, "EEE", { locale: dateLocale })}</span>
                <span className={cn("font-semibold tabular-nums", isLarge ? "text-base" : "text-sm")}>{format(item, "d")}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Un día sin ninguna hora no es un grupo de opciones vacío: es un aviso con qué hacer. */}
      {!loading && isDayEmpty && emptyDay}
      <div role="radiogroup" aria-label={t("schedule.pickTime")} aria-busy={loading} onKeyDown={moveInRadioGroup} className={cn("flex flex-col gap-3", !loading && isDayEmpty && "hidden")}>
        {loading && (
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: LOADING_CHIPS }, (_, index) => (
              <Skeleton key={index} className={cn("rounded-full pointer-coarse:h-11", isLarge ? "h-10 w-20" : "h-7 w-16")} />
            ))}
          </div>
        )}
        {!loading && !isDayEmpty && groups.map((group) => {
          const all = group.slots.map((minute) => ({ minute, date: atMinutes(day, minute) }));
          const enabled = all.filter((option) => !isSlotDisabled?.(option.date));
          const options = hideUnavailable ? enabled : all;
          return (
            <div key={group.id} className="flex flex-col gap-1.5">
              <Text as="span" variant="eyebrow">
                {group.label}
              </Text>
              {enabled.length === 0 ? (
                <span className="text-xs text-text-muted">{t("schedule.noSlots")}</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {options.map(({ minute, date }) => {
                    const disabled = Boolean(isSlotDisabled?.(date));
                    const active = selectedMinute === minute;
                    return (
                      <button
                        key={minute}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        tabIndex={active || (selectedMinute === null && minute === firstOpenMinute) ? 0 : -1}
                        disabled={disabled}
                        onClick={() => onChange(date)}
                        className={cn(
                          // Con dedo crecen de verdad: van pegadas y la zona invisible de 44 px taparía a la vecina.
                          "rounded-full border tabular-nums pointer-coarse:min-h-11 pointer-coarse:after:content-none",
                          isLarge ? "px-4 py-2 text-sm" : "px-2.5 py-1 text-xs",
                          "transition-colors duration-fast ease-out-expo motion-reduce:transition-none",
                          active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface text-text-primary hover:bg-surface-subtle",
                          disabled && "cursor-not-allowed opacity-40 line-through hover:bg-surface",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                        )}
                      >
                        {formatClock(date, current.intl)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
