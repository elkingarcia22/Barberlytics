import { parseISO } from "date-fns";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MetricCard } from "@/components/charts";
import { Text } from "@/components/typography";
import { MonthOccupancyGrid, type MonthOccupancyDay } from "@/components/scheduling";
import { cn } from "@/lib/utils";
import { QueryBoundary } from "@/lib/query";
import { PersonAvatar } from "./calendarShared";
import { monthKey, teamIds } from "./calendarModel";
import { useMonthQuery } from "./queries";
import { dayWeightOf } from "./dayWeight";
import { DayWeightBadge } from "./DayWeightBadge";
import { MonthSkeleton } from "@/components/scheduling";
import type { Barber, DayRhythm, TeamFilter } from "./types";

/**
 * La vista Mes: la ocupación de un barbero (o del equipo) día por día, con
 * tres cifras arriba —citas del mes, ocupación media, día más lleno— y la
 * rejilla debajo, con los días que suelen ser pesados o suaves marcados.
 * Tocar un día abre su panel al lado, sin dejar el mes.
 */

export interface CalendarMonthViewProps {
  branchId: string;
  date: Date;
  team: TeamFilter;
  barbers: readonly Barber[];
  onTeamChange: (team: TeamFilter) => void;
  /** Elegir de quién es la ocupación. Un barbero solo ve la suya: sin selector. */
  showTeam?: boolean;
  onSelectDay: (date: Date) => void;
  today?: Date;
  /** El día abierto en el panel, resaltado. */
  selectedDay?: Date | null;
  /** El ritmo de la barbería, para marcar los días pesados y suaves. */
  rhythm?: DayRhythm;
  /** Pantalla chica: las tres cifras van en un renglón y de quién es el mes lo elige la tira de la cabecera. */
  compact?: boolean;
}

export function CalendarMonthView({ branchId, date, team, barbers, onTeamChange, onSelectDay, today, selectedDay = null, rhythm, showTeam = true, compact = false }: CalendarMonthViewProps) {
  const t = useAppT();
  const { formatNumber, formatDate } = useLocale();
  // La ocupación del mes se pide de un barbero o de todo el equipo: con varios marcados, de todos.
  const picked = teamIds(team);
  const barberId = picked.length === 1 ? picked[0] : null;
  const query = useMonthQuery(branchId, monthKey(date), barberId);

  return (
    <div className="space-y-4" data-testid="calendar-month">
      {!compact && <div className="flex flex-wrap items-center justify-between gap-3">
        {showTeam && (
          <Select value={barberId ?? "all"} onValueChange={(value) => onTeamChange(value === "all" ? "all" : value)}>
            <SelectTrigger className="w-[240px]" aria-label={t("calendar.month.barber")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("calendar.team.all")}</SelectItem>
              <SelectSeparator />
              {barbers.map((barber) => (
                <SelectItem key={barber.id} value={barber.id}>
                  <span className="flex items-center gap-2">
                    <PersonAvatar name={barber.name} avatarUrl={barber.avatarUrl} size="sm" />
                    {barber.name}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Text variant="muted">{t("calendar.month.hint")}</Text>
      </div>}

      <QueryBoundary
        query={query}
        loading={<MonthSkeleton titles={[t("calendar.month.totalAppointments"), t("calendar.month.averageOccupancy"), t("calendar.month.busiestDay")]} />}
      >
        {(month) => {
          const days: MonthOccupancyDay[] = month.days.map((day) => {
            const at = parseISO(day.date);
            const weight = day.occupancy === null ? null : dayWeightOf(rhythm, at);
            return { date: at, occupancy: day.occupancy, count: day.count, marker: weight && weight.level !== "normal" ? <DayWeightBadge weight={weight} booked={day.count} compact={!compact} bare={compact} className={compact ? cn("mt-1.5 [&_svg]:size-3", weight.level === "heavy" ? "text-warning" : "text-info") : undefined} /> : undefined };
          });
          const working = month.days.filter((day) => day.occupancy !== null);
          const total = month.days.reduce((sum, day) => sum + day.count, 0);
          const average = working.length > 0 ? working.reduce((sum, day) => sum + (day.occupancy ?? 0), 0) / working.length : 0;
          const busiest = working.reduce<(typeof working)[number] | null>((best, day) => (best === null || (day.occupancy ?? 0) > (best.occupancy ?? 0) ? day : best), null);
          return (
            <div className="space-y-4">
              {compact ? (
                <Text size="sm" tone="muted" className="tabular-nums" data-testid="calendar-month-line">
                  {[
                    t("calendar.compact.monthLine", { count: formatNumber(total), percent: formatNumber(Math.round(average * 100)) }),
                    busiest ? t("calendar.compact.busiest", { day: formatDate(parseISO(busiest.date), { weekday: "short", day: "numeric" }) }) : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              ) : (
              <div className="grid gap-4 md:grid-cols-3">
                <MetricCard label={t("calendar.month.totalAppointments")} value={formatNumber(total)} />
                <MetricCard label={t("calendar.month.averageOccupancy")} value={`${formatNumber(Math.round(average * 100))}%`} />
                <MetricCard
                  label={t("calendar.month.busiestDay")}
                  value={busiest ? formatDate(parseISO(busiest.date), { weekday: "short", day: "numeric" }) : "—"}
                  caption={busiest ? `${formatNumber(Math.round((busiest.occupancy ?? 0) * 100))}% · ${t("calendar.meta.appointments", { count: busiest.count })}` : undefined}
                />
              </div>
              )}
              <MonthOccupancyGrid month={date} days={days} selected={selectedDay} today={today} onSelectDay={onSelectDay} />
            </div>
          );
        }}
      </QueryBoundary>
    </div>
  );
}
