import { format } from "date-fns";
import { ABSENCE_KIND_KEYS } from "@/features/team/workforce";
import type { Absence } from "@/features/team/absenceTypes";
import type { ScheduleEvent } from "@/components/scheduling/scheduleTypes";
import { parseLocal, workingHoursOn, type Translate } from "../calendarModel";
import type { Barber } from "../types";

/** Las ausencias por aprobar de un día, rayadas en la columna de quien las pide: todavía no bloquean la agenda. */
export function pendingAbsenceEvents(absences: readonly Absence[], barbers: readonly Barber[], date: Date, t: Translate): ScheduleEvent[] {
  const day = format(date, "yyyy-MM-dd");
  return absences
    .filter((item) => item.status === "pending" && item.startDate <= day && day <= item.endDate)
    .flatMap((item) => {
      const barber = barbers.find((entry) => entry.id === item.memberId);
      const hours = barber ? workingHoursOn(barber, date) : [];
      if (!barber || hours.length === 0) return [];
      return [
        {
          id: `absence-${item.id}`,
          resourceId: barber.id,
          start: parseLocal(`${day}T${hours[0].start}:00`),
          end: parseLocal(`${day}T${hours[hours.length - 1].end}:00`),
          kind: "block" as const,
          title: t("calendar.timeOff.ghost", { kind: t(ABSENCE_KIND_KEYS[item.kind]) }),
          subtitle: item.note || undefined,
          tone: "warning" as const,
          ghost: true,
          locked: true,
        },
      ];
    });
}
