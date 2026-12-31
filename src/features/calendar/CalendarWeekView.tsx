import * as React from "react";
import { addDays, format, isBefore, isSameDay, startOfDay } from "date-fns";
import { useQueries } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { WeekTableSkeleton } from "@/components/scheduling";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState } from "@/lib/query";
import { Text } from "@/components/typography";
import { calendarApi } from "./api";
import { calendarKeys } from "./queries";
import { agendaLive } from "./agendaLive";
import { PersonAvatar } from "./calendarShared";
import { isActive, servicesOf, servicesPrice, type ModelContext, teamIds } from "./calendarModel";
import { FULL_LOAD } from "./dayBrief";
import { FULL_CALENDAR_ACCESS, scopeDay } from "./calendarAccess";
import { WEEK_DAYS, weekCell, weekStartOf } from "./weekModel";
import { dayWeightOf } from "./dayWeight";
import { DayWeightBadge } from "./DayWeightBadge";
import { CompactWeek } from "./compact/CompactWeek";
import { EDGE_TO_EDGE } from "./compact/edgeToEdge";
import { dayFigure, type PeriodLens } from "./periodLens";
import type { Appointment, CalendarDay, DayRhythm, TeamFilter } from "./types";

/**
 * La vista Semana: una fila por barbero y una columna por día, con cuánto de
 * su jornada tiene reservado y cuántas citas. Sirve para ver de un vistazo
 * dónde sobra agenda y dónde no cabe nadie más. Cada día dice si suele ser
 * pesado o suave; tocar un día (o una celda) abre su panel al lado.
 */

export interface CalendarWeekViewProps {
  branchId: string;
  date: Date;
  team: TeamFilter;
  ctx: ModelContext;
  today?: Date;
  /** El día abierto en el panel, resaltado. */
  selectedDay?: Date | null;
  /** El ritmo de la barbería, para marcar los días pesados y suaves. */
  rhythm?: DayRhythm;
  onSelectDay: (date: Date, barberId: string | null) => void;
  /** En el teléfono, un renglón por día en vez de la tabla. */
  byDay?: boolean;
  /** Pantalla chica: la tabla va de borde a borde. */
  edgeToEdge?: boolean;
  /** Qué cuenta cada celda según los filtros. */
  lens: PeriodLens;
  /** Cuántas ausencias o bloqueos (los elegidos) tiene un día. */
  timeOffOn: (date: Date, barberIds: readonly string[]) => number;
}

export function CalendarWeekView({ branchId, date, team, ctx, today, selectedDay = null, rhythm, onSelectDay, byDay = false, edgeToEdge = false, lens, timeOffOn }: CalendarWeekViewProps) {
  const t = useAppT();
  const { formatDate, weekStartsOn } = useLocale();
  const days = React.useMemo(() => Array.from({ length: WEEK_DAYS }, (_, index) => addDays(weekStartOf(date, weekStartsOn), index)), [date, weekStartsOn]);
  const results = useQueries({
    queries: days.map((day) => {
      const key = format(day, "yyyy-MM-dd");
      return { ...agendaLive, queryKey: calendarKeys.day(branchId, key), queryFn: ({ signal }: { signal: AbortSignal }) => calendarApi.day(branchId, key, signal) };
    }),
  });

  const failed = results.find((result) => result.isError && !result.data);
  if (failed) return <ErrorState error={failed.error} onRetry={() => results.forEach((result) => void result.refetch())} />;
  if (results.some((result) => !result.data)) return <WeekTableSkeleton rows={Math.min(Math.max(ctx.catalog.barbers.length, 3), 8)} />;
  // Un barbero ve la semana suya: sus citas y lo que suman, no las del local.
  const access = ctx.access ?? FULL_CALENDAR_ACCESS;
  const week = results.map((result) => scopeDay(result.data as CalendarDay, access.ownBarberId));

  const picked = teamIds(team);
  const barbers = ctx.catalog.barbers.filter((barber) => {
    if (picked.length > 0) return picked.includes(barber.id);
    if (team === "all") return true;
    return days.some((day, index) => weekCell(barber, day, week[index]).load !== null);
  });

  const isPast = (day: Date) => Boolean(ctx.now && isBefore(day, startOfDay(ctx.now)));
  // Contando citas de un filtro, el dinero es el de esas citas; con huecos o ausencias, no dice nada.
  const expectedOf = (items: readonly Appointment[]) => items.reduce((sum, item) => sum + (item.payment?.total ?? servicesPrice(servicesOf(ctx.catalog, item))), 0);
  const showsMoney = access.showTotals && (lens.mode === "load" || lens.mode === "match");

  if (byDay) {
    const shown = new Set(barbers.map((barber) => barber.id));
    const compactDays = days.map((day, index) => {
      const active = week[index].appointments.filter((item) => isActive(item) && shown.has(item.barberId));
      const loads = barbers.map((barber) => weekCell(barber, day, week[index]).load).filter((load): load is number => load !== null);
      const matched = active.filter(lens.matches);
      const load = loads.length > 0 ? loads.reduce((sum, item) => sum + item, 0) / loads.length : null;
      return {
        date: day,
        count: active.length,
        load,
        expected: showsMoney ? ctx.formatMoney(expectedOf(lens.mode === "match" ? matched : active)) : undefined,
        figure: dayFigure(lens.mode, { load, matched: matched.length, total: active.length, timeOff: timeOffOn(day, [...shown]), past: isPast(day) }, t),
        weight: dayWeightOf(rhythm, day),
      };
    });
    return <CompactWeek days={compactDays} today={today} onSelectDay={(day) => onSelectDay(day, picked.length === 1 ? picked[0] : null)} />;
  }

  return (
    <div className="flex flex-1 flex-col gap-2" data-testid="calendar-week">
      {/* La tabla se queda con el alto que sobra: las filas se lo reparten. `h-px` deja que el 100 % de dentro se resuelva. */}
      <div className={cn("flex flex-[1_0_auto] flex-col overflow-hidden border-border bg-surface [&>[data-slot=table-container]]:flex-1", edgeToEdge ? cn("border-t pb-[var(--rail-clearance)]", EDGE_TO_EDGE) : "rounded-xl border")}>
        <Table className="h-full" aria-label={t("calendar.week.aria")}>
          <TableHeader>
            <TableRow>
              <TableHead>{t("calendar.field.barber")}</TableHead>
              {days.map((day, index) => {
                const active = week[index].appointments.filter(isActive);
                const matched = active.filter(lens.matches);
                const figure = dayFigure(lens.mode, { load: 0, matched: matched.length, total: active.length, timeOff: timeOffOn(day, barbers.map((barber) => barber.id)) }, t);
                const isToday = today ? isSameDay(day, today) : false;
                const isSelected = selectedDay ? isSameDay(day, selectedDay) : false;
                return (
                  <TableHead key={day.toISOString()} className={cn("text-center", isToday && "bg-primary/10", isSelected && "bg-primary/15")}>
                    <Button variant="ghost" size="sm" className="h-auto flex-col gap-0 py-1" onClick={() => onSelectDay(day, null)} aria-pressed={isSelected} aria-label={formatDate(day, { weekday: "long", day: "numeric", month: "long" })} data-testid={`calendar-week-day-${format(day, "yyyy-MM-dd")}`}>
                      <span className="flex items-center gap-1">
                        <Text as="span" weight="semibold" className="capitalize">
                          {formatDate(day, { weekday: "short", day: "numeric" })}
                        </Text>
                        <DayWeightBadge weight={dayWeightOf(rhythm, day)} booked={active.length} compact />
                      </span>
                      <Text as="span" variant="caption" className="tabular-nums">
                        {figure && lens.mode !== "free" ? [figure.value, figure.caption].filter(Boolean).join(" ") : t("calendar.meta.appointments", { count: active.length })}
                        {showsMoney && ` · ${ctx.formatMoney(expectedOf(lens.mode === "match" ? matched : active))}`}
                      </Text>
                    </Button>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {barbers.map((barber) => (
              <TableRow key={barber.id}>
                <TableHead scope="row">
                  <span className="flex min-w-0 items-center gap-2">
                    <PersonAvatar name={barber.name} avatarUrl={barber.avatarUrl} size="sm" />
                    <Text as="span" weight="medium" className="truncate">
                      {barber.name}
                    </Text>
                  </span>
                </TableHead>
                {days.map((day, index) => {
                  const cell = weekCell(barber, day, week[index]);
                  const figure = dayFigure(
                    lens.mode,
                    { load: cell.load, matched: week[index].appointments.filter((item) => item.barberId === barber.id && lens.matches(item)).length, total: cell.count, timeOff: timeOffOn(day, [barber.id]), past: isPast(day) },
                    t
                  );
                  if (cell.load === null && !figure) {
                    return (
                      <TableCell key={day.toISOString()} className="bg-surface-muted/60 text-center">
                        <Text as="span" variant="caption">
                          {t("calendar.meta.notWorking")}
                        </Text>
                      </TableCell>
                    );
                  }
                  const percent = Math.round((cell.load ?? 0) * 100);
                  const share = figure ? figure.share : cell.load;
                  const dayName = formatDate(day, { weekday: "long", day: "numeric" });
                  return (
                    <TableCell key={day.toISOString()} className={cn("h-px p-1", selectedDay && isSameDay(day, selectedDay) && "bg-primary/5")}>
                      <Button
                        variant="ghost"
                        className={cn("h-full min-h-12 w-full flex-col items-stretch justify-center gap-1 px-2 py-1.5", figure?.empty && "opacity-60")}
                        onClick={() => onSelectDay(day, barber.id)}
                        aria-label={figure ? `${barber.name}, ${dayName}: ${figure.spoken}` : t("calendar.week.cell", { name: barber.name, day: dayName, percent, count: cell.count })}
                      >
                        <span className="flex items-baseline justify-between gap-1">
                          <Text as="span" weight="semibold" className="tabular-nums">
                            {figure ? figure.value : `${percent}%`}
                          </Text>
                          <Text as="span" variant="caption" className="tabular-nums">
                            {figure ? figure.caption : cell.count}
                          </Text>
                        </span>
                        {share !== null && <Progress value={Math.round(share * 100)} color={!figure && share >= FULL_LOAD ? "warning" : "primary"} className="h-1" aria-hidden="true" />}
                      </Button>
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {!edgeToEdge && lens.mode === "load" && <Text variant="caption">{t("calendar.week.hint")}</Text>}
    </div>
  );
}
