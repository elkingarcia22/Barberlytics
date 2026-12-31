import { z } from "zod";
import type { AppMessageKey } from "@/app/i18n/types";

/**
 * Los avisos de la campana: qué son y cómo se leen (docs/API_CONTRACT.md, «Avisos»). Los usan la web y la app móvil.
 */

const kindSchema = z.enum(["onlineBooking", "cancelled", "noShow", "whatsappFailed", "whatsappReply", "clientArrived", "lowStock", "outOfStock", "registerDifference", "registerOpen", "payrollDue", "payrollPaid", "lowReview", "absenceRequested", "absenceDecided", "waitlistJoined", "rescheduled", "newDevice", "accessLocked", "payrollApproved", "payAdjustment", "rentDue", "payDispute", "payDisputeAnswered", "shiftRequested", "shiftSwapAsked", "shiftDecided", "unpaidAccounts", "payableDue", "scheduleChanged"]);
export type NotificationKind = z.infer<typeof kindSchema>;

const notificationSchema = z.object({
  id: z.string(),
  kind: kindSchema,
  at: z.string(),
  href: z.string(),
  tone: z.enum(["info", "warning", "negative", "positive"]),
  params: z.record(z.string(), z.union([z.string(), z.number()])),
  read: z.boolean(),
  /** Para cuál de los perfiles de la persona es, si tiene varios. */
  profile: z.enum(["owner", "admin", "recepcion", "barbero-comision", "barbero-renta"]).optional(),
});
export type AppNotification = z.infer<typeof notificationSchema>;
export const notificationListSchema = z.object({ items: z.array(notificationSchema), unread: z.number() });

export const NOTIFICATION_KEYS: Readonly<Record<NotificationKind, { title: AppMessageKey; body: AppMessageKey }>> = {
  onlineBooking: { title: "notifications.onlineBooking.title", body: "notifications.onlineBooking.body" },
  cancelled: { title: "notifications.cancelled.title", body: "notifications.cancelled.body" },
  noShow: { title: "notifications.noShow.title", body: "notifications.noShow.body" },
  whatsappFailed: { title: "notifications.whatsappFailed.title", body: "notifications.whatsappFailed.body" },
  whatsappReply: { title: "notifications.whatsappReply.title", body: "notifications.whatsappReply.body" },
  clientArrived: { title: "notifications.clientArrived.title", body: "notifications.clientArrived.body" },
  lowStock: { title: "notifications.lowStock.title", body: "notifications.lowStock.body" },
  outOfStock: { title: "notifications.outOfStock.title", body: "notifications.outOfStock.body" },
  registerDifference: { title: "notifications.registerDifference.title", body: "notifications.registerDifference.body" },
  registerOpen: { title: "notifications.registerOpen.title", body: "notifications.registerOpen.body" },
  payrollDue: { title: "notifications.payrollDue.title", body: "notifications.payrollDue.body" },
  payrollPaid: { title: "notifications.payrollPaid.title", body: "notifications.payrollPaid.body" },
  lowReview: { title: "notifications.lowReview.title", body: "notifications.lowReview.body" },
  absenceRequested: { title: "notifications.absenceRequested.title", body: "notifications.absenceRequested.body" },
  absenceDecided: { title: "notifications.absenceDecided.title", body: "notifications.absenceDecided.body" },
  waitlistJoined: { title: "notifications.waitlistJoined.title", body: "notifications.waitlistJoined.body" },
  rescheduled: { title: "notifications.rescheduled.title", body: "notifications.rescheduled.body" },
  newDevice: { title: "notifications.newDevice.title", body: "notifications.newDevice.body" },
  accessLocked: { title: "notifications.accessLocked.title", body: "notifications.accessLocked.body" },
  payrollApproved: { title: "notifications.payrollApproved.title", body: "notifications.payrollApproved.body" },
  payAdjustment: { title: "notifications.payAdjustment.title", body: "notifications.payAdjustment.body" },
  rentDue: { title: "notifications.rentDue.title", body: "notifications.rentDue.body" },
  payDispute: { title: "notifications.payDispute.title", body: "notifications.payDispute.body" },
  payDisputeAnswered: { title: "notifications.payDisputeAnswered.title", body: "notifications.payDisputeAnswered.body" },
  shiftRequested: { title: "notifications.shiftRequested.title", body: "notifications.shiftRequested.body" },
  shiftSwapAsked: { title: "notifications.shiftSwapAsked.title", body: "notifications.shiftSwapAsked.body" },
  shiftDecided: { title: "notifications.shiftDecided.title", body: "notifications.shiftDecided.body" },
  scheduleChanged: { title: "notifications.scheduleChanged.title", body: "notifications.scheduleChanged.body" },
  unpaidAccounts: { title: "notifications.unpaidAccounts.title", body: "notifications.unpaidAccounts.body" },
  payableDue: { title: "notifications.payableDue.title", body: "notifications.payableDue.body" },
};

const DAY_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const WHEN_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

export interface NotificationTextDeps {
  t: (key: AppMessageKey, params?: Readonly<Record<string, string | number>>) => string;
  formatMoney: (value: number) => string;
  formatDate: (value: Date | number, options?: Intl.DateTimeFormatOptions) => string;
}

/** «2026-10-18» → «18 oct»; las cifras de dinero con la moneda de la sucursal. */
function formatParams(params: AppNotification["params"], deps: NotificationTextDeps): Record<string, string | number> {
  const out: Record<string, string | number> = { ...params };
  for (const key of ["day", "from", "to", "withDay"] as const) if (typeof params[key] === "string") out[key] = deps.formatDate(new Date(`${params[key]}T12:00:00`), DAY_FORMAT);
  if (typeof params.amount === "number") out.amount = deps.formatMoney(Math.abs(params.amount));
  if (params.status === "approved" || params.status === "rejected") out.status = deps.t(params.status === "approved" ? "notifications.absenceApproved" : "notifications.absenceRejected");
  if (typeof params.window === "string") out.window = deps.t(`calendar.waitlist.when.${params.window}` as AppMessageKey).toLowerCase();
  if (typeof params.change === "string") out.change = deps.t(`notifications.scheduleChanged.kind.${params.change}` as AppMessageKey);
  if (typeof params.amount === "number") out.direction = deps.t(params.amount < 0 ? "notifications.missing" : "notifications.over");
  return out;
}

/** El aviso en palabras, en el idioma de quien lo lee. */
export function notificationText(item: AppNotification, deps: NotificationTextDeps): { title: string; description: string; date: string } {
  const params = formatParams(item.params, deps);
  const keys = NOTIFICATION_KEYS[item.kind];
  return { title: deps.t(keys.title, params), description: deps.t(keys.body, params), date: deps.formatDate(new Date(item.at), WHEN_FORMAT) };
}

/** A un WhatsApp que falló se le puede llamar o reintentar: el celular y el mensaje, si vienen. */
export function failedMessageOf(item: AppNotification): { phone: string; messageId: string } | null {
  if (item.kind !== "whatsappFailed") return null;
  const { phone, messageId } = item.params;
  return { phone: typeof phone === "string" ? phone.replace(/[^\d+]/g, "") : "", messageId: typeof messageId === "string" ? messageId : "" };
}
