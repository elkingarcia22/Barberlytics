import * as React from "react";
import { addDays, format, isSameDay } from "date-fns";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { UserRound } from "@/icons/glyphs/UserRound";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { RowActionsMenu } from "@/components/data-display";
import { DayStrip, formatClock, type ShiftDay } from "@/components/scheduling";
import { SectionHeader } from "@/components/utility";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { rangesOf } from "../shiftRanges";
import { TeamPersonAvatar } from "../teamShared";
import type { DayClosure, WeekRow, WorkingRange } from "../types";
import { minutesOf, shiftHours, type HoursAccess } from "./shiftEditing";

/** Siete días en el ancho del teléfono: cada uno cede lo mismo y la semana entera se ve sin deslizar. */
const WHOLE_WEEK = "gap-1 [&>button]:w-0 [&>button]:flex-1";
const DAYS_IN_WEEK = 7;

export interface DayShiftsListProps {
  weekStart: Date;
  today: Date;
  rows: readonly WeekRow[];
  closures: readonly DayClosure[];
  access: HoursAccess;
  /** Quién puede ir a la agenda de esa persona. */
  canSeeCalendar: (memberId: string) => boolean;
  /** Abre el editor del turno: desde ahí también se borra o se vuelve al horario fijo. */
  onEdit: (row: WeekRow, day: ShiftDay) => void;
  onOpenProfile: (memberId: string) => void;
  onOpenCalendar: (memberId: string) => void;
}

/**
 * Horas de trabajo en el teléfono. La rejilla de escritorio cruza personas con siete días y no cabe; de pie, en el
 * local, la pregunta es otra: quién trabaja hoy y a qué horas. Por eso primero se elige el día y debajo sale el
 * equipo, con quien trabaja arriba y quien descansa después. Tocar a alguien abre su turno de ese día.
 */
export function DayShiftsList({ weekStart, today, rows, closures, access, canSeeCalendar, onEdit, onOpenProfile, onOpenCalendar }: DayShiftsListProps) {
  const t = useAppT();
  const { current, formatNumber } = useLocale();
  // Se guarda el día de la semana, no la fecha: al pasar de semana sigues en el mismo día.
  const [dayIndex, setDayIndex] = React.useState((today.getDay() + DAYS_IN_WEEK - 1) % DAYS_IN_WEEK);
  const date = addDays(weekStart, dayIndex);
  const dayKey = format(date, "yyyy-MM-dd");
  const closure = closures.find((item) => item.date === dayKey);
  const dayOf = (row: WeekRow) => row.days.find((item) => item.date === dayKey);
  const clock = (value: string) => formatClock(new Date(2000, 0, 1, Math.floor(minutesOf(value) / 60), minutesOf(value) % 60), current.intl);
  const pieces = (range: WorkingRange) => rangesOf(range).map((piece) => `${clock(piece.start)} – ${clock(piece.end)}`);
  const hours = (value: number) => t("hours.drawer.hoursShort", { hours: formatNumber(value, { maximumFractionDigits: 1 }) });
  const groups = [
    { id: "working", title: t("hours.drawer.whoWorks"), items: rows.filter((row) => dayOf(row)?.range) },
    { id: "off", title: t("hours.drawer.whoOff"), items: rows.filter((row) => !dayOf(row)?.range) },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="flex flex-col gap-section" data-testid="hours-by-day">
      <DayStrip
        first={weekStart}
        count={DAYS_IN_WEEK}
        value={date}
        onChange={(next) => setDayIndex(Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(weekStart, index)).findIndex((item) => isSameDay(item, next)))}
        marked={new Set(closures.map((item) => item.date))}
        ariaLabel={t("hours.drawer.dayLabel")}
        className={WHOLE_WEEK}
      />
      {closure && (
        <Alert variant="warning">
          <AlertTitle>{closure.name}</AlertTitle>
        </Alert>
      )}
      {groups.map((group) => (
        <section key={group.id} className="flex flex-col gap-2">
          <SectionHeader className="border-b-0 pb-0" title={`${group.title} · ${formatNumber(group.items.length)}`} />
          <ListItemGroup aria-label={group.title}>
            {group.items.map((row) => {
              const shift = dayOf(row);
              const canEdit = Boolean(shift) && access.canEditDay(row.memberId);
              return (
                <ListItem
                  key={row.memberId}
                  leading={<TeamPersonAvatar name={row.name} avatarUrl={row.avatarUrl} />}
                  title={row.name}
                  description={
                    // Un turno partido va en dos renglones: en uno solo se corta justo la hora de salida.
                    shift?.range ? (
                      <span className="flex flex-col tabular-nums">
                        {pieces(shift.range).map((piece) => (
                          <span key={piece}>{piece}</span>
                        ))}
                      </span>
                    ) : (
                      t("hours.drawer.off")
                    )
                  }
                  badge={shift?.overridden ? <Badge variant="neutral">{t("hours.drawer.onlyToday")}</Badge> : undefined}
                  meta={shift?.range ? <span className="tabular-nums">{hours(shiftHours(shift.range))}</span> : undefined}
                  onClick={canEdit && shift ? () => onEdit(row, { date, range: shift.range, overridden: shift.overridden }) : undefined}
                  actions={
                    <RowActionsMenu
                      rowLabel={row.name}
                      actions={[
                        { id: "profile", label: t("teamHours.openProfile"), icon: <UserRound />, onSelect: () => onOpenProfile(row.memberId) },
                        ...(canSeeCalendar(row.memberId) ? [{ id: "calendar", label: t("teamMember.action.schedule"), icon: <CalendarDays />, onSelect: () => onOpenCalendar(row.memberId) }] : []),
                      ]}
                    />
                  }
                  data-testid={`hours-row-${row.memberId}`}
                />
              );
            })}
          </ListItemGroup>
        </section>
      ))}
    </div>
  );
}
