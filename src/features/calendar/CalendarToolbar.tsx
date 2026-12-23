import * as React from "react";
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { useLocale } from "@/i18n";
import { useAppT } from "@/app/i18n";
import { calendarLocale } from "@/components/date/calendarLocale";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AppMessageKey } from "@/app/i18n/types";
import { TeamPicker } from "./TeamPicker";
import { periodLabel, stepDate, stepLabels } from "./calendarPeriod";
import type { Barber, CalendarView, TeamFilter } from "./types";
import { PeriodStepper } from "@/components/date";

/**
 * La barra del calendario y, a la vez, su cabecera: no hay título encima —las
 * migas ya dicen dónde estás— para que la agenda gane alto. De izquierda a
 * derecha: el filtro Equipo, la fecha con sus flechas y el salto a otra
 * fecha, «Hoy» cuando no se está en hoy, los filtros, lo cobrado, la vista y
 * las acciones de la pantalla. Es la de escritorio: por debajo de 1024 px manda
 * `compact/CompactHeader`.
 */

export interface CalendarToolbarProps {
  date: Date;
  isToday: boolean;
  view: CalendarView;
  team: TeamFilter;
  barbers: readonly Barber[];
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
  onTeamChange: (team: TeamFilter) => void;
  /** Elegir a quién se ve. Un barbero solo ve su columna: para él no hay equipo que elegir. */
  showTeam?: boolean;
  /** El control de filtros (estado, servicio, densidad), cuando la vista lo admite: va en la misma fila, tras la fecha. */
  status?: React.ReactNode;
  /** Un dato corto del día (lo cobrado), tras los filtros; se pliega cuando falta ancho. */
  summary?: React.ReactNode;
  /** El buscador de citas: la lupa a la izquierda del cambio de vista, que se abre en un campo. */
  search?: React.ReactNode;
  /** Los ajustes de cómo se ve (color, qué cuenta la tarjeta, densidad): a la derecha, tras el cambio de vista. */
  viewSettings?: React.ReactNode;
  /** Las acciones de la pantalla, al final de la fila. */
  actions?: React.ReactNode;
  /** Algo corto entre el buscador y el cambio de vista (lo que falta aprobar). */
  beforeView?: React.ReactNode;
  /** Una marca del día dentro del campo de la fecha, junto al texto (si suele ser pesado o suave). */
  dateBadge?: React.ReactNode;
}

/** Las vistas con su atajo de una letra (`useCalendarShortcuts`): el menú los enseña para que se aprendan. */
const VIEWS: readonly { value: CalendarView; label: AppMessageKey; shortcut: string }[] = [
  { value: "agenda", label: "calendar.view.agenda", shortcut: "A" },
  { value: "day", label: "calendar.view.day", shortcut: "D" },
  { value: "week", label: "calendar.view.week", shortcut: "W" },
  { value: "month", label: "calendar.view.month", shortcut: "M" },
];

export function CalendarToolbar({ date, isToday, view, team, barbers, onDateChange, onViewChange, onTeamChange, showTeam = true, status, summary, search, viewSettings, actions, dateBadge, beforeView }: CalendarToolbarProps) {
  const t = useAppT();
  const { locale } = useLocale();
  const dateLocale = calendarLocale(locale);
  const viewLabel = t(VIEWS.find((option) => option.value === view)?.label ?? "calendar.view.day");
  const labels = stepLabels(view);

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="calendar-toolbar">
      {showTeam && <TeamPicker team={team} barbers={barbers} onTeamChange={onTeamChange} />}

      <PeriodStepper
        variant="toolbar"
        label={periodLabel(date, view, dateLocale)}
        badge={dateBadge}
        onStep={(direction) => onDateChange(stepDate(date, view, direction))}
        previousLabel={t(labels.previous)}
        nextLabel={t(labels.next)}
        picker={{ selected: date, onSelect: onDateChange, ariaLabel: t("calendar.jumpToDate"), locale: dateLocale, testId: "calendar-date" }}
        today={isToday ? undefined : { label: t("date.today"), onSelect: () => onDateChange(new Date()), testId: "calendar-today" }}
      />

      {status}
      {summary}

      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {search}
          {beforeView}
          {/* La vista en un menú y no en cuatro segmentos: la fila tiene que caber
              en una línea con la lateral abierta, y cambiar de vista tiene atajo. */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" aria-label={`${t("date.changeView")}: ${viewLabel}`} data-testid="calendar-view">
                {viewLabel}
                <ChevronDown className="text-text-muted" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuRadioGroup value={view} onValueChange={(value) => onViewChange(value as CalendarView)}>
                {VIEWS.map((option) => (
                  <DropdownMenuRadioItem key={option.value} value={option.value}>
                    {t(option.label)}
                    <DropdownMenuShortcut>{option.shortcut}</DropdownMenuShortcut>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          {viewSettings}
          {actions}
      </div>
    </div>
  );
}
