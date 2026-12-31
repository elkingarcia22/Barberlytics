import * as React from "react";

import type { ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment, Barber, CalendarDay } from "@/features/calendar/types";
import { blockColumnId, weekAppointments, weekDaysOf, weekEvents, weekHours, weekResources } from "@/features/calendar/weekBarberModel";
import { toLocalIso } from "@/features/calendar/calendarModel";
import { t } from "~/i18n";
import { useOnline } from "~/vaho/device/network";
import { longDate } from "~/vaho/date/dateText";
import { ResourceDayGrid } from "~/vaho/scheduling";

import { newAppointment, newBlock } from "./agendaRoutes";
import { countText } from "./agendaText";
import type { AgendaDay } from "./useAgendaDay";
import { useGridActions } from "./useGridActions";

export interface WeekBarberGridProps extends Pick<AgendaDay, "can" | "now"> {
  ctx: ModelContext;
  barber: Barber;
  dates: readonly Date[];
  days: readonly CalendarDay[];
  /** Citas que se apagan: las que no cumplen el filtro puesto. */
  isFaded?: (appointment: Appointment) => boolean;
  onOpenDay: (date: Date) => void;
}

/** La semana de una sola persona, por horas y con un día por columna, igual que en la web. */
export function WeekBarberGrid({ ctx, can, now, barber, dates, days, isFaded, onOpenDay }: WeekBarberGridProps) {
  const isOffline = useOnline() === false;
  const week = React.useMemo(() => weekDaysOf(dates, days, barber, can.ownBarberId), [dates, days, barber, can.ownBarberId]);
  const { appointments, resources, events, hours } = React.useMemo(() => {
    const own = weekAppointments(week, barber.id);
    const columns = weekResources(week, { ctx, barberId: barber.id }, { name: longDate, subtitle: countText });
    const cards = weekEvents(week, own, { ctx, barberId: barber.id, isFaded, narrow: true });
    return { appointments: own, resources: columns, events: cards, hours: weekHours(columns, own, cards) };
  }, [week, ctx, barber.id, isFaded]);
  const { openBlock: _open, appointmentMenu: _appointment, blockMenu: _block, ...handlers } = useGridActions({
    ctx,
    can,
    now,
    appointmentOf: (id) => appointments.find((item) => item.id === id),
    blockOf: (id) => week.flatMap(({ key, data }) => data.blocks.filter((block) => blockColumnId(block, key) === id))[0],
    targetOf: ({ resourceId }) => {
      const found = week.find(({ key }) => key === resourceId);
      return found && { day: found.data, date: found.date, barberId: barber.id };
    },
  });
  return (
    <ResourceDayGrid
      key={`${barber.id}-${week[0].key}`}
      sideBySide
      date={dates[0]}
      now={now}
      resources={resources}
      events={events}
      startHour={hours.startHour}
      endHour={hours.endHour}
      offline={isOffline}
      onHeaderPress={(resource) => resource.date && onOpenDay(resource.date)}
      onSlotPress={!can.canCreateAppointments ? undefined : ({ start, resourceId }) => newAppointment({ date: resourceId, time: toLocalIso(start).slice(11), barberId: barber.id })}
      offHours={can.canForce}
      resourceActions={() => [
        ...(can.canCreateAppointments ? [{ id: "appointment", label: t("calendar.create.title") }] : []),
        ...(can.canCreateBlock ? [{ id: "block", label: t("calendar.barberMenu.block") }] : []),
      ]}
      onResourceAction={({ id }, action) => (action === "block" ? newBlock(id, barber.id) : newAppointment({ date: id, barberId: barber.id }))}
      {...handlers}
    />
  );
}
