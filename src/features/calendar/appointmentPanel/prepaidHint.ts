import type { ModelContext } from "../calendarModel";
import { pendingPrepaid, prepaidRefundTo } from "../checkoutMath";
import type { Appointment } from "../types";

/** Lo que hay que saber antes de decidir: cuánto pagó por adelantado y a dónde volvería. */
export function prepaidHint(appointment: Appointment, ctx: ModelContext): string {
  return ctx.t(prepaidRefundTo(appointment.online?.method) === "credit" ? "calendar.prepaid.hintCredit" : "calendar.prepaid.hintCard", { amount: ctx.formatMoney(pendingPrepaid(appointment)) });
}
