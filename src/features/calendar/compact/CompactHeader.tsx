import * as React from "react";
import { addDays, format, isSameMonth, type Locale } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale, type WeekStartsOn } from "@/i18n";
import { ScreenMenu, type RailActionSpec } from "@/components/action-rail";
import { Button } from "@/components/ui/button";
import { EllipsisVertical } from "@/icons/glyphs/EllipsisVertical";
import { Filter } from "@/icons/glyphs/Filter";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { Chip } from "@/components/ai-interaction";
import { PeriodStepper } from "@/components/date";
import { calendarLocale } from "@/components/date/calendarLocale";
import { capitalize } from "@/lib/utils";
import { WEEK_DAYS, weekStartOf } from "../weekModel";
import { stepDate, stepLabels } from "../calendarPeriod";
import { teamIds } from "../calendarModel";
import { FILTERS_ACTION, VIEW_OPTIONS_ACTION } from "./compactActions";
import { MonthPanel } from "./MonthPanel";
import type { Barber, CalendarView, TeamFilter } from "../types";

/**
 * La cabecera de la agenda por debajo de 1024 px: una fila con el día y, debajo, de quién es la agenda que se
 * mira. Tocar la fecha despliega el mes debajo y empuja la agenda. Junto a la fecha, los tres botones de la barra de
 * escritorio: «Filtros», «Ajustes de la vista» (con la vista al comienzo) y «Más acciones» (buscar, bloquear, cobros, ausencias…).
 * «Hoy» va delante de la tira: en la fila no cabe.
 * Crear cita va en el botón redondo. Lo que esté puesto y cambie lo que se ve (filtros, una ausencia sola) sale delante de la tira, para
 * que nadie crea que el día está vacío.
 */
export interface CompactHeaderProps {
  date: Date;
  /** Hoy en la sede. */
  today: Date;
  isToday: boolean;
  view: CalendarView;
  onDateChange: (date: Date) => void;
  dateBadge?: React.ReactNode;
  /** A quién se puede mirar. Vacío para un barbero: solo ve su columna. */
  barbers: readonly Barber[];
  team: TeamFilter;
  onTeamChange: (team: TeamFilter) => void;
  /** Lo que está puesto y cambia lo que se ve y se quita desde aquí. */
  applied: readonly { id: string; label: string; onRemove: () => void }[];
  /** Todo lo de la pantalla. Filtros y ajustes tienen su botón; lo demás va en «Más acciones». */
  actions: readonly RailActionSpec[];
  /** Cuántos filtros hay puestos. */
  filterCount: number;
  /** Lo que lleva ganado hoy el barbero, en el sitio que la tira deja libre. */
  earnings?: React.ReactNode;
}

/** El chip mide 32 px; la zona que responde al dedo, 44. */
const TOUCH_CHIP = "relative shrink-0 after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-['']";

/** Los dos de escritorio, delante de los nombres: quien trabaja ese día o el equipo entero, en varias columnas. */
const TEAM_PRESETS = [
  { id: "working", label: "calendar.team.working" },
  { id: "all", label: "calendar.team.all" },
] as const;

const TOOL = "relative size-11 shrink-0 rounded-full";

const dayLabel = (date: Date, todayLabel: string | null, locale: Locale) => (todayLabel ? `${todayLabel}, ${format(date, "d MMM", { locale })}` : capitalize(format(date, "EEE d MMM", { locale })));

/** El año solo si no es este, y entonces con el mes corto: entre las flechas y los tres botones quedan unos 100 px. */
const monthLabel = (date: Date, today: Date, locale: Locale) => capitalize(format(date, date.getFullYear() === today.getFullYear() ? "LLLL" : "LLL yyyy", { locale }));

/** «8 – 14 dic»: el mes se repite solo si la semana cae en dos. */
function weekLabel(date: Date, locale: Locale, weekStartsOn?: WeekStartsOn) {
  const start = weekStartOf(date, weekStartsOn);
  const end = addDays(start, WEEK_DAYS - 1);
  return `${format(start, isSameMonth(start, end) ? "d" : "d MMM", { locale })} – ${format(end, "d MMM", { locale })}`;
}

export function CompactHeader({ date, today, isToday, view, onDateChange, dateBadge, barbers, team, onTeamChange, applied, actions, filterCount, earnings }: CompactHeaderProps) {
  const t = useAppT();
  const { locale, weekStartsOn } = useLocale();
  const dateLocale = calendarLocale(locale);
  const labels = stepLabels(view);
  const byDay = view === "day" || view === "agenda";
  const label = byDay ? dayLabel(date, isToday ? t("date.today") : null, dateLocale) : view === "month" ? monthLabel(date, today, dateLocale) : weekLabel(date, dateLocale, weekStartsOn);
  const filters = actions.find((action) => action.id === FILTERS_ACTION);
  const viewOptions = actions.find((action) => action.id === VIEW_OPTIONS_ACTION);
  const rest = actions.filter((action) => action !== filters && action !== viewOptions);
  const picked = teamIds(team);
  const [monthOpen, setMonthOpen] = React.useState(false);
  const monthId = React.useId();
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
      {/* En los teléfonos más estrechos los botones bajan a su propia línea: junto a la fecha la cortarían. */}
      <div className="-mx-2 flex items-center max-[349px]:flex-wrap max-[349px]:justify-end">
        <PeriodStepper
          variant="spread"
          size="touch"
          className="min-w-0 flex-1 max-[349px]:basis-full"
          label={label}
          badge={dateBadge}
          onStep={(direction) => onDateChange(stepDate(date, view, direction))}
          previousLabel={t(labels.previous)}
          nextLabel={t(labels.next)}
          picker={{ selected: date, onSelect: onDateChange, ariaLabel: t("calendar.jumpToDate"), locale: dateLocale, testId: "calendar-date", panel: { id: monthId, open: monthOpen, onOpenChange: setMonthOpen } }}
        />
        <div className="mr-2 flex shrink-0 items-center gap-1">
          {filters && (
            <Button variant="outline" size="icon" className={TOOL} aria-label={filterCount > 0 ? `${filters.label}, ${t("calendar.compact.filtersOn", { count: filterCount })}` : filters.label} onClick={filters.onSelect} data-testid="calendar-filters-open">
              <Filter className="size-5" />
              {filterCount > 0 && <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-micro font-bold tabular-nums text-primary-foreground">{filterCount}</span>}
            </Button>
          )}
          {viewOptions && (
            <Button variant="outline" size="icon" className={TOOL} aria-label={viewOptions.label} onClick={viewOptions.onSelect} data-testid="calendar-view-options">
              <SlidersHorizontal className="size-5" />
            </Button>
          )}
          <ScreenMenu
            actions={rest}
            title={t("action.more")}
            trigger={
              <Button variant="outline" size="icon" className={TOOL} aria-label={t("action.more")} data-testid="calendar-more">
                <EllipsisVertical className="size-5" />
              </Button>
            }
          />
        </div>
      </div>
      <MonthPanel id={monthId} open={monthOpen} date={date} onDateChange={onDateChange} onClose={() => setMonthOpen(false)} locale={dateLocale} />
      {(hasStrip || !isToday || applied.length > 0 || earnings) && (
        <div
          ref={stripRef}
          role="group"
          aria-label={hasStrip ? t("calendar.team") : t("calendar.filters.button")}
          className="relative -mx-4 flex min-h-11 items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
          data-testid="calendar-barber-strip"
        >
          {!isToday && (
            <span className="flex shrink-0" data-testid="calendar-today">
              <Chip className={TOUCH_CHIP} label={t("date.today")} onClick={() => onDateChange(today)} />
            </span>
          )}
          {applied.map((item) => (
            <span key={item.id} className="flex shrink-0" data-testid={`calendar-applied-${item.id}`}>
              <Chip tone="info" label={item.label} removable onRemove={item.onRemove} className="h-8" />
            </span>
          ))}
          {earnings}
          {hasStrip && TEAM_PRESETS.map(({ id, label: text }) => <Chip key={id} className={TOUCH_CHIP} label={t(text)} selected={team === id} tone={team === id ? "primary" : "default"} onClick={() => onTeamChange(id)} />)}
          {hasStrip &&
            barbers.map((barber) => (
              <span key={barber.id} data-barber className="flex shrink-0">
                <Chip className={TOUCH_CHIP} label={barber.name.split(" ")[0]} selected={picked.includes(barber.id)} tone={picked.includes(barber.id) ? "primary" : "default"} onClick={() => onTeamChange(barber.id)} />
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
