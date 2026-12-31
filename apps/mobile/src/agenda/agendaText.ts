import { differenceInMinutes, isSameDay, isValid, parseISO } from "date-fns";

import { formatClock } from "@/components/scheduling/scheduleUtils";
import type { ConfirmationKind } from "@/features/calendar/appointmentPanel/confirmation";
import type { AppointmentStage } from "@/features/calendar/appointmentPlaybook";
import { appointmentEnd, appointmentStart, appointmentTotal, durationLabel, findBarber, lateMinutes, type ModelContext } from "@/features/calendar/calendarModel";
import { PAYMENT_METHOD_KEYS, type Appointment } from "@/features/calendar/types";
import { dayKey } from "~/data/calendar";
import type { BadgeVariant } from "~/vaho/data-display";
import { DATE_LOCALE, shortDate, shortWeekday } from "~/vaho/date/dateText";
import type { PanelCardTone } from "~/vaho/panel";

/** Cómo se dice la agenda en la app: los mismos textos que en la web, con lo que el teléfono pide más corto. */

/** «3:30 p. m.», sin partirse al final de la línea. */
export const clock = (date: Date): string => formatClock(date, DATE_LOCALE).replace(/\s/g, "\u00a0");

/** «1 cita», «8 citas». */
export const countText = (count: number): string => (count === 1 ? `${count} cita` : `${count} citas`);

/** Una hora al final de una frase que ya trae su punto: «p. m.» no lleva dos. */
export const beforePeriod = (text: string): string => text.replace(/\.$/, "");

/** «Hoy, 22 dic» o «Mié 23 dic». */
export function dayText(date: Date, now: Date): string {
  if (isSameDay(date, now)) return `Hoy, ${shortDate(date, now)}`;
  const weekday = shortWeekday(date);
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${shortDate(date, now)}`;
}

/** El día de la ruta, o hoy si no viene o no se entiende. */
export const dateOfRoute = (value: string | undefined): string => (value && isValid(parseISO(value)) ? value.slice(0, 10) : dayKey(new Date()));

export const STAGE_CARD: Readonly<Record<AppointmentStage, PanelCardTone>> = {
  late: "danger",
  upcoming: "primary",
  waiting: "info",
  seated: "primary",
  toCollect: "warning",
  paid: "success",
  noShow: "danger",
  cancelled: "danger",
  missed: "danger",
};

export const CONFIRMATION_BADGE: Readonly<Record<ConfirmationKind, BadgeVariant>> = {
  confirmed: "positive",
  pending: "neutral",
  noAnswer: "warning",
  reschedule: "warning",
  declined: "negative",
};

const firstName = (name: string | undefined): string => name?.split(" ")[0] ?? "";

/** En qué va la cita y qué toca, en dos líneas: «Llegó hace 12 min» y «Pásalo a la silla…». */
export function momentOf(appointment: Appointment, stage: AppointmentStage, ctx: ModelContext): { title: string; lead: string } {
  const { t, now, access } = ctx;
  const barber = firstName(findBarber(ctx.catalog, appointment.barberId)?.name);
  const end = clock(appointmentEnd(appointment));
  switch (stage) {
    case "upcoming":
      return { title: t("calendar.panel.stage.upcoming", { time: clock(appointmentStart(appointment)) }), lead: t("calendar.panel.stage.upcomingLine", { barber }) };
    case "late":
      return {
        title: `${durationLabel(lateMinutes(appointment, now) ?? 0)} tarde`,
        lead: access?.canContact === false ? "Si no llega, marca la cita como «No vino»." : t("calendar.panel.stage.lateLine"),
      };
    case "waiting": {
      const arrival = appointment.history.findLast((entry) => entry.event === "status:arrived");
      const minutes = arrival && now ? differenceInMinutes(now, new Date(arrival.at)) : 0;
      return { title: minutes > 0 ? t("calendar.panel.stage.waiting", { time: durationLabel(minutes) }) : t("calendar.panel.stage.waitingNow"), lead: t("calendar.panel.stage.waitingLine", { barber }) };
    }
    case "seated":
      return { title: t("calendar.panel.stage.seated", { barber }), lead: t("calendar.panel.stage.seatedLine", { time: beforePeriod(end) }) };
    case "toCollect":
      return { title: t("calendar.panel.stage.toCollect"), lead: t("calendar.panel.stage.toCollectLine", { time: beforePeriod(end) }) };
    case "paid": {
      const { payment } = appointment;
      return {
        title: ctx.formatMoney(payment?.total ?? appointmentTotal(ctx.catalog, appointment)),
        lead: payment ? t("calendar.panel.stage.paidLine", { method: t(PAYMENT_METHOD_KEYS[payment.method]), tip: ctx.formatMoney(payment.tip) }) : "",
      };
    }
    case "noShow":
    case "cancelled":
    case "missed":
      return { title: "El hueco quedó libre", lead: "Si quiere volver, agéndale otra cita." };
  }
}
