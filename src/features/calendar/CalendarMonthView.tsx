import * as React from "react";
import { isBefore, parseISO, startOfDay } from "date-fns";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Text } from "@/components/typography";
import { MonthOccupancyGrid, type MonthOccupancyDay } from "@/components/scheduling";
import { ActionMenu, type FooterAction } from "@/components/blocks";
import { cn } from "@/lib/utils";
import { QueryBoundary } from "@/lib/query";
import { PersonAvatar } from "./calendarShared";
import { isActive, monthKey, teamIds } from "./calendarModel";
import { useMonthQuery } from "./queries";
import { dayWeightOf } from "./dayWeight";
import { DayWeightBadge } from "./DayWeightBadge";
import { MonthSkeleton } from "@/components/scheduling";
import { EDGE_TO_EDGE } from "./compact/edgeToEdge";
import { dayFigure, periodSummary, type PeriodDay, type PeriodLens, type PeriodMode } from "./periodLens";
import type { Appointment, Barber, DayRhythm, TeamFilter } from "./types";

/**
 * La vista Mes: la ocupación de un barbero (o del equipo) día por día, con el
 * resumen en una línea y la rejilla llenando el resto de la pantalla, con los
 * días que suelen ser pesados o suaves marcados. Con un filtro puesto cada día
 * cuenta lo que lo cumple. Tocar un día abre su panel al lado, sin dejar el mes.
 */

const TOP_KEY: Record<PeriodMode, AppMessageKey> = { load: "calendar.compact.busiest", match: "calendar.lens.top", free: "calendar.lens.topFree", timeOff: "calendar.lens.top" };

export interface CalendarMonthViewProps {
  branchId: string;
  date: Date;
  team: TeamFilter;
  barbers: readonly Barber[];
  onTeamChange: (team: TeamFilter) => void;
  /** Elegir de quién es la ocupación. Un barbero solo ve la suya: sin selector. */
  showTeam?: boolean;
  onSelectDay: (date: Date) => void;
  /** Qué se puede hacer con el barbero elegido (ver, editar, bloquear). */
  barberActions?: (barber: Barber) => readonly FooterAction[];
  today?: Date;
  /** El día abierto en el panel, resaltado. */
  selectedDay?: Date | null;
  /** El ritmo de la barbería, para marcar los días pesados y suaves. */
  rhythm?: DayRhythm;
  /** Pantalla chica: la rejilla va de borde a borde y de quién es el mes lo elige la tira de la cabecera. */
  compact?: boolean;
  /** Qué cuenta cada día según los filtros. */
  lens: PeriodLens;
  /** Las citas del mes, para contar las que cumplen un filtro; sin ellas, todavía cargan. */
  appointments?: readonly Appointment[];
  /** Cuántas ausencias o bloqueos (los elegidos) tiene un día. */
  timeOffOn: (date: Date, barberIds: readonly string[]) => number;
}

export function CalendarMonthView({ branchId, date, team, barbers, onTeamChange, onSelectDay, barberActions, today, selectedDay = null, rhythm, showTeam = true, compact = false, lens, appointments, timeOffOn }: CalendarMonthViewProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  // La ocupación del mes se pide de un barbero o de todo el equipo: con varios marcados, de todos.
  const picked = teamIds(team);
  const barberId = picked.length === 1 ? picked[0] : null;
  const barber = barbers.find((item) => item.id === barberId);
  const barberMenu = barber && barberActions && <ActionMenu actions={barberActions(barber)} label={t("calendar.barberMenu.label", { name: barber.name })} testId="calendar-month-barber-menu" />;
  const query = useMonthQuery(branchId, monthKey(date), barberId);

  const skeleton = <MonthSkeleton className={compact ? cn(EDGE_TO_EDGE, "rounded-none border-x-0 border-b-0") : undefined} />;
  // El mes pide sus cifras aparte de las citas: con un filtro hacen falta las dos.
  const waits = lens.mode === "match" && !appointments;
  const byDay = React.useMemo(() => {
    const days = new Map<string, Appointment[]>();
    for (const item of appointments ?? []) {
      if (!isActive(item) || (barberId && item.barberId !== barberId)) continue;
      const key = item.start.slice(0, 10);
      days.set(key, [...(days.get(key) ?? []), item]);
    }
    return days;
  }, [appointments, barberId]);

  return (
    <div className={cn("flex flex-1 flex-col", compact ? "gap-2" : "gap-3")} data-testid="calendar-month">
      <QueryBoundary query={query} loading={skeleton}>
        {(month) => {
          if (waits) return skeleton;
          const measured: PeriodDay[] = month.days.map((day) => {
            const at = parseISO(day.date);
            return { date: at, load: day.occupancy, total: day.count, matched: (byDay.get(day.date) ?? []).filter(lens.matches).length, timeOff: timeOffOn(at, picked), past: Boolean(today && isBefore(at, startOfDay(today))) };
          });
          const days: MonthOccupancyDay[] = month.days.map((day, index) => {
            const { date: at } = measured[index];
            const weight = day.occupancy === null ? null : dayWeightOf(rhythm, at);
            return {
              date: at,
              occupancy: day.occupancy,
              count: day.count,
              alert: day.alert,
              figure: dayFigure(lens.mode, measured[index], t),
              marker: weight && weight.level !== "normal" ? <DayWeightBadge weight={weight} booked={day.count} compact={!compact} bare={compact} className={compact ? cn("[&_svg]:size-2.5", weight.level === "heavy" ? "text-warning" : "text-info") : undefined} /> : undefined,
            };
          });
          const { text, top } = periodSummary(lens.mode, measured, t);
          return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                {!compact && showTeam && (
                  <div className="flex items-center gap-2">
                    <Select value={barberId ?? "all"} onValueChange={(value) => onTeamChange(value === "all" ? "all" : value)}>
                      <SelectTrigger className="w-[240px]" aria-label={t("calendar.month.barber")}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("calendar.team.all")}</SelectItem>
                        <SelectSeparator />
                        {barbers.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            <span className="flex items-center gap-2">
                              <PersonAvatar name={item.name} avatarUrl={item.avatarUrl} size="sm" />
                              {item.name}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {barberMenu}
                  </div>
                )}
                <Text size="sm" tone="muted" className="tabular-nums" data-testid="calendar-month-line">
                  {[text, top ? t(TOP_KEY[lens.mode], { day: formatDate(top, { weekday: "short", day: "numeric" }) }) : null].filter(Boolean).join(" · ")}
                </Text>
                {compact && barberMenu}
              </div>
              <MonthOccupancyGrid month={date} days={days} selected={selectedDay} today={today} onSelectDay={onSelectDay} fill edgeToEdge={compact} className={compact ? cn(EDGE_TO_EDGE, "pb-[var(--rail-clearance)]") : undefined} />
            </>
          );
        }}
      </QueryBoundary>
    </div>
  );
}
