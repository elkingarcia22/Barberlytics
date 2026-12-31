import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { CalendarIcon } from "@/icons/glyphs/CalendarIcon";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";

import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { useLocale } from "@/i18n";
import { calendarLocale as resolveCalendarLocale } from "./calendarLocale";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
} from "@/components/ui/popover";
import { isValidDate } from "./dateUtils";

export interface DualDateRangePickerProps {
  /** Start date value */
  startDate?: Date | null;
  /** End date value */
  endDate?: Date | null;
  /** Callback when dates change */
  onChange?: (range: { startDate: Date | undefined; endDate: Date | undefined }) => void;
  /** Callback when explicitly applied */
  onApply?: () => void;
  /** Label for start date */
  startLabel?: string;
  /** Label for end date */
  endLabel?: string;
  /** Start date placeholder */
  startPlaceholder?: string;
  /** End date placeholder */
  endPlaceholder?: string;
  /** Error message for start date */
  startError?: string;
  /** Error message for end date */
  endError?: string;
  /** Minimum selectable date */
  minDate?: Date;
  /** Maximum selectable date */
  maxDate?: Date;
  /** Disabled state */
  disabled?: boolean;
  /** Locale (default: 'es') */
  locale?: string;
  /** Additional container classes */
  className?: string;
  /** Whether to close the popover immediately after selecting the start date */
  autoCloseOnStartSelect?: boolean;
  /**
   * Controlled open state — pass this together with `onOpenChange` to open
   * or close the popover from the parent (e.g. right after picking a preset
   * duration, so the calendar is already active for the author to confirm
   * or change the start date). Omit both to keep the picker's own
   * click-to-open behavior, unchanged for every existing caller.
   */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Format date in Despegar/Avianca flight booking style: "Mié. 9 sep. 2026"
 */
function formatFlightDate(date: Date | null | undefined, locale: string = "es"): string {
  if (!date || !isValidDate(date)) return "";
  try {
    const weekday = date.toLocaleDateString(locale, { weekday: "short" });
    const day = date.getDate();
    const month = date.toLocaleDateString(locale, { month: "short" });
    const year = date.getFullYear();
    const capW = weekday.charAt(0).toUpperCase() + weekday.slice(1).replace(".", "");
    const capM = month.replace(".", "");
    return `${capW}. ${day} ${capM}. ${year}`;
  } catch {
    return date.toLocaleDateString();
  }
}

export const DualDateRangePicker = React.forwardRef<
  HTMLDivElement,
  DualDateRangePickerProps
>(({
  startDate,
  endDate,
  onChange,
  onApply,
  startLabel,
  endLabel,
  startPlaceholder,
  endPlaceholder,
  startError,
  endError,
  minDate,
  maxDate,
  disabled = false,
  locale,
  className,
  autoCloseOnStartSelect = false,
  open: openProp,
  onOpenChange,
}, ref) => {
  // Sin etiquetas propias manda el idioma de la aplicación; con ellas, gana
  // quien lo monta, que suele saber mejor cómo se llama esa fecha ahí.
  const { current, locale: activeLocale, t } = useLocale();
  const intlLocale = locale ?? current.intl;
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpenControlled = openProp !== undefined;
  const open = isOpenControlled ? openProp : internalOpen;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isOpenControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isOpenControlled, onOpenChange]
  );
  const [activeStep, setActiveStep] = React.useState<"start" | "end">("start");

  // Abrir desde afuera siempre empieza por el inicio: es el mismo punto de
  // partida que tiene el picker al montarse, y es lo único que un padre
  // externo (elegir una duración) tiene sentido que decida por el autor.
  const wasOpenRef = React.useRef(open);
  React.useEffect(() => {
    if (isOpenControlled && open && !wasOpenRef.current) setActiveStep("start");
    wasOpenRef.current = open;
  }, [isOpenControlled, open]);
  const [tempFrom, setTempFrom] = React.useState<Date | undefined>(
    startDate && isValidDate(startDate) ? startDate : undefined
  );
  const [tempTo, setTempTo] = React.useState<Date | undefined>(
    endDate && isValidDate(endDate) ? endDate : undefined
  );
  const [hoverDate, setHoverDate] = React.useState<Date | undefined>(undefined);

  // Synchronize internal state with props when open changes or values change from outside
  React.useEffect(() => {
    if (startDate && isValidDate(startDate)) {
      setTempFrom(startDate);
    } else {
      setTempFrom(undefined);
    }
  }, [startDate]);

  React.useEffect(() => {
    if (endDate && isValidDate(endDate)) {
      setTempTo(endDate);
    } else {
      setTempTo(undefined);
    }
  }, [endDate]);

  const calendarLocale = resolveCalendarLocale(activeLocale);

  const handleOpenStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    setActiveStep("start");
    setOpen(true);
  };

  const handleOpenEnd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    setActiveStep("end");
    setOpen(true);
  };

  const handleDayClick = (day: Date) => {
    // Block selection while the calendar is still sliding between the
    // start/end views, so a click mid-animation can't register against
    // the step it hasn't visually landed on yet.
    if (transitionEnabled) return;
    if (minDate && day < minDate) return;
    if (maxDate && day > maxDate) return;

    if (activeStep === "start") {
      setTempFrom(day);
      // If previously selected end date is before the new start date, clear it
      if (tempTo && day > tempTo) {
        setTempTo(undefined);
        onChange?.({ startDate: day, endDate: undefined });
      } else {
        onChange?.({ startDate: day, endDate: tempTo });
      }
      if (autoCloseOnStartSelect) {
        setOpen(false);
      } else {
        // Flight booking UX: automatically advance to the return/end date selection
        setActiveStep("end");
      }
    } else {
      // activeStep === "end"
      if (!tempFrom) {
        setTempFrom(day);
        onChange?.({ startDate: day, endDate: undefined });
        setActiveStep("end");
      } else if (day < tempFrom) {
        // If clicked date is before start date, set it as new start date and stay in 'end' step
        setTempFrom(day);
        setTempTo(undefined);
        onChange?.({ startDate: day, endDate: undefined });
        setActiveStep("end");
      } else {
        // Valid end date >= start date
        setTempTo(day);
        onChange?.({ startDate: tempFrom, endDate: day });
      }
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setTempFrom(undefined);
    setTempTo(undefined);
    setHoverDate(undefined);
    setActiveStep("start");
    onChange?.({ startDate: undefined, endDate: undefined });
  };

  const handleApply = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.({ startDate: tempFrom, endDate: tempTo });
    onApply?.();
    setOpen(false);
  };

  // Preview range during hover if selecting end date
  const displaySelectedRange: DateRange | undefined = React.useMemo(() => {
    if (tempFrom && tempTo) {
      return { from: tempFrom, to: tempTo };
    }
    if (tempFrom && !tempTo && activeStep === "end" && hoverDate && hoverDate >= tempFrom) {
      return { from: tempFrom, to: hoverDate };
    }
    if (tempFrom) {
      return { from: tempFrom, to: undefined };
    }
    return undefined;
  }, [tempFrom, tempTo, activeStep, hoverDate]);

  const hasStart = !!tempFrom;
  const hasEnd = !!tempTo;
  const startText = tempFrom ? formatFlightDate(tempFrom, intlLocale) : (startPlaceholder ?? t("date.select"));
  const endText = tempTo ? formatFlightDate(tempTo, intlLocale) : (endPlaceholder ?? t("date.select"));
  const canApply = hasStart && hasEnd;

  const [transitionEnabled, setTransitionEnabled] = React.useState(false);
  const [renderedStep, setRenderedStep] = React.useState(activeStep);

  React.useEffect(() => {
    if (activeStep !== renderedStep) {
      // Step 1: Enable transition class
      setTransitionEnabled(true);
      
      // Step 2: Wait for React to render the transition class, then change the transform value
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setRenderedStep(activeStep);
          // Step 3: Remove transition class after animation finishes (500ms)
          setTimeout(() => {
            setTransitionEnabled(false);
          }, 550);
        });
      });
    }
  }, [activeStep, renderedStep]);

  return (
    <div ref={ref} className={cn("flex flex-col gap-1.5 w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        {/* Cada fecha tiene su botón: el conjunto solo ancla el globo. Es el ancla de Radix y no `PopoverAnchor`,
            que dejaría de abrirse como hoja en pantalla chica. */}
        <PopoverPrimitive.Anchor asChild>
          <div className="grid gap-4 sm:grid-cols-2 w-full">
            {/* Input Fecha de Inicio */}
            <div className="flex flex-col gap-1.5">
              <span className="text-ui font-semibold text-text-primary">
                {startLabel ?? t("date.start")}
              </span>
              <button
                type="button"
                onClick={handleOpenStart}
                disabled={disabled}
                aria-label={`${startLabel ?? t("date.start")}: ${startText}`}
                aria-haspopup="dialog"
                aria-expanded={open && activeStep === "start"}
                className={cn(
                  "relative flex h-10 w-full items-center gap-2.5 rounded-lg border bg-surface px-3.5 text-left text-ui transition",
                  open && activeStep === "start"
                    ? "border-primary ring-2 ring-primary/20 bg-primary/[0.03] shadow-card"
                    : "border-border hover:border-primary/30",
                  startError && "border-destructive focus:border-destructive",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <CalendarIcon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    hasStart ? "text-primary" : "text-muted-foreground"
                  )}
                  strokeWidth={2}
                />
                <span
                  className={cn(
                    "truncate font-medium text-ui",
                    hasStart ? "text-text-primary" : "text-muted-foreground"
                  )}
                >
                  {startText}
                </span>

                {/* Subtle active indicator dot */}
                {open && activeStep === "start" && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                )}
              </button>
              {startError && (
                <span className="text-label text-destructive">{startError}</span>
              )}
            </div>

            {/* Input Fecha de Cierre */}
            <div className="flex flex-col gap-1.5">
              <span className="text-ui font-semibold text-text-primary">
                {endLabel ?? t("date.end")}
              </span>
              <button
                type="button"
                onClick={handleOpenEnd}
                disabled={disabled}
                aria-label={`${endLabel ?? t("date.end")}: ${endText}`}
                aria-haspopup="dialog"
                aria-expanded={open && activeStep === "end"}
                className={cn(
                  "relative flex h-10 w-full items-center gap-2.5 rounded-lg border bg-surface px-3.5 text-left text-ui transition",
                  open && activeStep === "end"
                    ? "border-primary ring-2 ring-primary/20 bg-primary/[0.03] shadow-card"
                    : "border-border hover:border-primary/30",
                  endError && "border-destructive focus:border-destructive",
                  disabled && "opacity-50 cursor-not-allowed"
                )}
              >
                <CalendarIcon
                  className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    hasEnd ? "text-primary" : "text-muted-foreground"
                  )}
                  strokeWidth={2}
                />
                <span
                  className={cn(
                    "truncate font-medium text-ui",
                    hasEnd ? "text-text-primary" : "text-muted-foreground"
                  )}
                >
                  {endText}
                </span>

                {/* Subtle active indicator dot */}
                {open && activeStep === "end" && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                )}
              </button>
              {endError && (
                <span className="text-label text-destructive">{endError}</span>
              )}
            </div>
          </div>
        </PopoverPrimitive.Anchor>

        <PopoverContent
          sheetTitle={activeStep === "start" ? (startLabel ?? t("date.start")) : (endLabel ?? t("date.end"))}
          className="w-[var(--radix-popover-trigger-width)] p-0 bg-transparent border-none shadow-none z-popover data-open:animate-in data-open:fade-in data-open:slide-in-from-top-2 data-open:zoom-in-100 data-open:duration-moderate data-open:[animation-timing-function:ease-out]"
          align="start"
          sideOffset={8}
          onPointerDownOutside={(e) => {
            const target = e.target as HTMLElement;
            // Si el clic fue en los botones de duración, dejamos que pase el clic nativo
            if (!target.closest("[data-period-picker]")) {
              // Si es un clic afuera normal, evitamos que se cierre para cumplir con que
              // solo se cierre con 'Aplicar' o 'Borrar'.
              e.preventDefault();
            }
          }}
        >
          {/* Animated sliding container */}
          <div
            className={cn(
              "w-max rounded-2xl border border-border bg-popover shadow-[0_12px_40px_rgb(0,0,0,0.18)] overflow-hidden origin-top flex flex-col max-h-[var(--radix-popover-content-available-height)]",
              transitionEnabled && "transition-transform duration-slow ease-in-out"
            )}
            style={{
              transform: renderedStep === "start" ? "translateX(0)" : "translateX(calc(var(--radix-popover-trigger-width) - 100%))"
            }}
          >
            {/* Header step switcher tabs inside the popover */}
            <div className="flex items-center border-b border-border/60 bg-muted/30 px-4 py-2.5 shrink-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-text-secondary">
                <button
                  type="button"
                  onClick={() => setActiveStep("start")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition cursor-pointer",
                    activeStep === "start"
                      ? "bg-surface text-primary shadow-card ring-1 ring-border font-bold"
                      : "text-muted-foreground hover:text-text-primary hover:bg-surface"
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{t("date.startShort")}</span>
                  <span className={cn(hasStart ? "text-text-primary" : "text-muted-foreground italic")}>
                    {hasStart ? formatFlightDate(tempFrom, intlLocale) : t("date.undefined")}
                  </span>
                </button>

                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />

                <button
                  type="button"
                  onClick={() => setActiveStep("end")}
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition cursor-pointer",
                    activeStep === "end"
                      ? "bg-surface text-primary shadow-card ring-1 ring-border font-bold"
                      : "text-muted-foreground hover:text-text-primary hover:bg-surface"
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  <span>{t("date.endShort")}</span>
                  <span className={cn(hasEnd ? "text-text-primary" : "text-muted-foreground italic")}>
                    {hasEnd ? formatFlightDate(tempTo, intlLocale) : t("date.undefined")}
                  </span>
                </button>
              </div>

              <div className="ml-auto text-caption font-medium text-muted-foreground pl-6 pr-2">
                {activeStep === "start" ? t("date.selectStart") : (hasEnd ? "" : t("date.selectEnd"))}
              </div>
            </div>

            {/* Dual Month Calendar */}
            <div
              className={cn(
                "p-3 overflow-y-auto min-h-0",
                transitionEnabled && "pointer-events-none"
              )}
              style={{ paddingRight: "0.5rem" }}
              onMouseLeave={() => setHoverDate(undefined)}
            >
            <Calendar
              mode="range"
              locale={calendarLocale}
              selected={displaySelectedRange}
              onSelect={(_, triggerDate) => {
                if (triggerDate) {
                  handleDayClick(triggerDate);
                }
              }}
              onDayClick={(day) => {
                handleDayClick(day);
              }}
              onDayMouseEnter={(day) => {
                if (activeStep === "end" && tempFrom && !tempTo) {
                  setHoverDate(day);
                }
              }}
              disabled={(date: Date) => {
                if (minDate && date < minDate) return true;
                if (maxDate && date > maxDate) return true;
                return false;
              }}
              numberOfMonths={2}
            />
          </div>

          {/* Footer with Borrar and Aplicar buttons (Despegar / Avianca style) */}
          <div className="flex items-center justify-between border-t border-border/60 bg-muted/30 px-5 py-3 shrink-0">
            <button
              type="button"
              onClick={handleClear}
              className="tap-target text-ui font-semibold text-text-secondary hover:text-text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm cursor-pointer"
            >
              {t("date.clear")}
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleApply}
                disabled={!canApply}
                className={cn(
                  "flex h-9 items-center justify-center rounded-full bg-primary px-5 text-ui font-bold text-primary-foreground shadow-card transition",
                  canApply
                    ? "hover:brightness-110 active:scale-95 cursor-pointer"
                    : "opacity-40 cursor-not-allowed"
                )}
              >
                {t("common.apply")}
              </button>
            </div>
          </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
});

DualDateRangePicker.displayName = "DualDateRangePicker";
