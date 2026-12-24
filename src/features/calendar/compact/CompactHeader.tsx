import * as React from "react";
import { format } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Chip } from "@/components/ai-interaction";
import { PeriodStepper } from "@/components/date";
import { calendarLocale } from "@/components/date/calendarLocale";
import { capitalize } from "@/lib/utils";
import { periodLabel, stepDate, stepLabels } from "../calendarPeriod";
import type { Barber, CalendarView, TeamFilter } from "../types";

/**
 * La cabecera de la agenda por debajo de 1024 px: una fila con el día y, debajo, de quién es la agenda que se
 * mira. Nada más: la vista, los filtros, buscar, bloquear y los ajustes van en el «⋯» y crear cita, en el botón
 * redondo. Lo que esté puesto y cambie lo que se ve (filtros, una ausencia sola) sale delante de la tira, para
 * que nadie crea que el día está vacío.
 */
export interface CompactHeaderProps {
  date: Date;
  isToday: boolean;
  view: CalendarView;
  onDateChange: (date: Date) => void;
  dateBadge?: React.ReactNode;
  /** A quién se puede mirar. Vacío para un barbero: solo ve su columna. */
  barbers: readonly Barber[];
  team: TeamFilter;
  onTeamChange: (team: TeamFilter) => void;
  /** «Todo el equipo» delante de los nombres: en el teléfono, la vista Día enseña a una sola persona y no lo lleva. */
  withEveryone: boolean;
  /** Lo que está puesto y cambia lo que se ve y se quita desde aquí. */
  applied: readonly { id: string; label: string; onRemove: () => void }[];
  /** Lo que lleva ganado hoy el barbero, en el sitio que la tira deja libre. */
  earnings?: React.ReactNode;
}

/** El chip mide 32 px; la zona que responde al dedo, 44. */
const TOUCH_CHIP = "relative shrink-0 after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']";

export function CompactHeader({ date, isToday, view, onDateChange, dateBadge, barbers, team, onTeamChange, withEveryone, applied, earnings }: CompactHeaderProps) {
  const t = useAppT();
  const { locale } = useLocale();
  const dateLocale = calendarLocale(locale);
  const labels = stepLabels(view);
  const byDay = view === "day" || view === "agenda";
  const label = byDay ? (isToday ? `${t("date.today")}, ${format(date, "d MMM", { locale: dateLocale })}` : capitalize(format(date, "EEE d MMM", { locale: dateLocale }))) : view === "month" && date.getFullYear() === new Date().getFullYear() ? capitalize(format(date, "LLLL", { locale: dateLocale })) : periodLabel(date, view, dateLocale);
  const everyone = team === "working" || team === "all";
  const stripRef = React.useRef<HTMLDivElement>(null);
  const hasStrip = barbers.length > 1;

  // Quien se mira siempre se ve en la tira, aunque llegue por un enlace o por el buscador.
  React.useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>('[aria-pressed="true"][data-barber], [data-barber] [aria-pressed="true"]');
    if (!strip || !chip) return;
    strip.scrollTo?.({ left: chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2 });
  }, [team, hasStrip]);

  return (
    <div className="-mt-4 flex flex-col gap-1" data-testid="calendar-compact-header">
      <PeriodStepper
        variant="spread"
        size="touch"
        className="-mx-2"
        label={label}
        badge={dateBadge}
        onStep={(direction) => onDateChange(stepDate(date, view, direction))}
        previousLabel={t(labels.previous)}
        nextLabel={t(labels.next)}
        picker={{ selected: date, onSelect: onDateChange, ariaLabel: t("calendar.jumpToDate"), locale: dateLocale, testId: "calendar-date" }}
        today={isToday ? undefined : { label: t("date.today"), onSelect: () => onDateChange(new Date()), testId: "calendar-today" }}
      />
      {(hasStrip || applied.length > 0 || earnings) && (
        <div
          ref={stripRef}
          role="group"
          aria-label={hasStrip ? t("calendar.team") : t("calendar.filters.button")}
          className="relative -mx-4 flex min-h-11 items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
          data-testid="calendar-barber-strip"
        >
          {applied.map((item) => (
            <span key={item.id} className="flex shrink-0" data-testid={`calendar-applied-${item.id}`}>
              <Chip tone="info" label={item.label} removable onRemove={item.onRemove} className="h-8" />
            </span>
          ))}
          {earnings}
          {hasStrip && withEveryone && <Chip className={TOUCH_CHIP} label={t("calendar.team.all")} selected={everyone} tone={everyone ? "primary" : "default"} onClick={() => onTeamChange("working")} />}
          {hasStrip &&
            barbers.map((barber) => (
              <span key={barber.id} data-barber className="flex shrink-0">
                <Chip className={TOUCH_CHIP} label={barber.name.split(" ")[0]} selected={team === barber.id} tone={team === barber.id ? "primary" : "default"} onClick={() => onTeamChange(barber.id)} />
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
