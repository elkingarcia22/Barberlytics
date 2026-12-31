import * as React from "react";
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { Palmtree } from "@/icons/glyphs/Palmtree";
import { X } from "@/icons/glyphs/X";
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
import { useFoldToFit } from "@/hooks/useFoldToFit";
import { cn } from "@/lib/utils";
import { TeamPicker } from "./TeamPicker";
import { periodLabel, stepDate, stepLabels } from "./calendarPeriod";
import type { Barber, CalendarView, TeamFilter } from "./types";
import { PeriodStepper } from "@/components/date";

/**
 * La barra del calendario y, a la vez, su cabecera: no hay título encima —las
 * migas ya dicen dónde estás— para que la agenda gane alto. De izquierda a
 * derecha: el filtro Equipo, la fecha con sus flechas y el salto a otra
 * fecha, «Hoy» cuando no se está en hoy, la hora de la sede, lo cobrado y, al
 * otro lado, la vista, los filtros, sus ajustes y las acciones de la pantalla.
 * Las citas se buscan en la cabecera (⌘K). Mirando una sola ausencia (`showing`)
 * quedan nada más la fecha, qué se mira y la vista. Va siempre en una línea: cuando no cabe (se abre
 * un panel al lado, la ventana es chica) se pliega por pasos (`TOOLBAR_FOLDS`)
 * y lo que se quita sigue en «⋮» o en los ajustes de la vista. Es la de escritorio: por debajo de 1024 px manda
 * `compact/CompactHeader`.
 */

export interface CalendarToolbarProps {
  date: Date;
  /** Hoy en la sede. */
  today: Date;
  isToday: boolean;
  view: CalendarView;
  team: TeamFilter;
  barbers: readonly Barber[];
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
  onTeamChange: (team: TeamFilter) => void;
  /** Elegir a quién se ve. Un barbero solo ve su columna: para él no hay equipo que elegir. */
  showTeam?: boolean;
  /** El control de filtros (estado, servicio, densidad), cuando la vista lo admite: va a la izquierda de los ajustes de la vista. */
  status?: React.ReactNode;
  /** El reloj de la sede, junto a la fecha. Es lo primero que se quita. */
  clock?: React.ReactNode;
  /** Un aviso que se queda aunque falte sitio (sin conexión, sede sin zona horaria). */
  notice?: React.ReactNode;
  /** Un dato corto del día (lo cobrado), tras la hora; se pliega cuando falta ancho. */
  summary?: React.ReactNode;
  /** Los ajustes de cómo se ve (color, qué cuenta la tarjeta, densidad): a la derecha, tras los filtros. */
  viewSettings?: (state: { withFilters: boolean }) => React.ReactNode;
  /** Las acciones de la pantalla, al final de la fila. */
  actions?: (state: { iconOnly: boolean }) => React.ReactNode;
  /** Accesos antes del cambio de vista (la lista de espera, lo que falta aprobar). Se quitan después del reloj. */
  shortcuts?: React.ReactNode;
  /** La ausencia o el bloqueo que se está mirando solo: la barra se queda en lo que hace falta para verlo y salir. */
  showing?: { label: string; onStop: () => void };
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

/** Qué se pliega, en orden, hasta que la fila cabe en una línea. */
const TOOLBAR_FOLDS = { clock: 1, shortcuts: 2, filtersInSettings: 3, summary: 4, teamIcon: 5, actionsIcon: 6, wrap: 7 } as const;

export function CalendarToolbar({ date, today, isToday, view, team, barbers, onDateChange, onViewChange, onTeamChange, showTeam = true, status, summary, viewSettings, actions, dateBadge, shortcuts, showing, clock, notice }: CalendarToolbarProps) {
  const t = useAppT();
  const { locale, weekStartsOn } = useLocale();
  const dateLocale = calendarLocale(locale);
  const viewLabel = t(VIEWS.find((option) => option.value === view)?.label ?? "calendar.view.day");
  const labels = stepLabels(view);
  const { ref, folded } = useFoldToFit(TOOLBAR_FOLDS.wrap);
  const filtersInSettings = folded >= TOOLBAR_FOLDS.filtersInSettings;

  return (
    <div ref={ref} className={cn("flex min-w-0 items-center gap-2 [&>*]:shrink-0", folded >= TOOLBAR_FOLDS.wrap && "flex-wrap")} data-folded={folded} data-testid="calendar-toolbar">
      {showTeam && !showing && <TeamPicker team={team} barbers={barbers} onTeamChange={onTeamChange} iconOnly={folded >= TOOLBAR_FOLDS.teamIcon} />}

      <PeriodStepper
        variant="toolbar"
        label={periodLabel(date, view, dateLocale, weekStartsOn)}
        badge={dateBadge}
        onStep={(direction) => onDateChange(stepDate(date, view, direction))}
        previousLabel={t(labels.previous)}
        nextLabel={t(labels.next)}
        picker={{ selected: date, onSelect: onDateChange, ariaLabel: t("calendar.jumpToDate"), locale: dateLocale, testId: "calendar-date" }}
        today={isToday ? undefined : { label: t("date.today"), onSelect: () => onDateChange(today), testId: "calendar-today" }}
      />

      {showing && (
        <Button variant="outline" className="gap-1.5 border-primary/40 bg-primary/10" onClick={showing.onStop} aria-label={t("calendar.timeOff.stopShowing", { name: showing.label })} data-testid="calendar-time-off-shown">
          <Palmtree className="text-primary" /> {showing.label} <X className="text-text-muted" />
        </Button>
      )}
      {!showing && folded < TOOLBAR_FOLDS.clock && clock}
      {!showing && folded < TOOLBAR_FOLDS.summary && summary}

      <div className="ml-auto flex items-center justify-end gap-2">
          {notice}
          {!showing && folded < TOOLBAR_FOLDS.shortcuts && shortcuts}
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
          {!showing && (
            <>
              {!filtersInSettings && status}
              {viewSettings?.({ withFilters: filtersInSettings })}
              {actions?.({ iconOnly: folded >= TOOLBAR_FOLDS.actionsIcon })}
            </>
          )}
      </div>
    </div>
  );
}
