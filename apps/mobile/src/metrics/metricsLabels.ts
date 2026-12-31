import type { AppMessageKey } from "@/app/i18n/types";
import type { AppointmentStatus, BookingMethod, ClientType, Daypart, IncomeLine, PaymentMethod, VisitFrequency } from "@/features/metrics/types";
import type { ChartTone } from "@/lib/charts/spec";

/** Los nombres de cada parte, los mismos de la web. */
export const INCOME_KEYS: Readonly<Record<IncomeLine, AppMessageKey>> = {
  services: "metrics.income.services",
  products: "metrics.income.products",
  taxes: "metrics.income.taxes",
  tips: "metrics.income.tips",
  fees: "metrics.income.fees",
  noShow: "metrics.income.noShow",
};
export const PAYMENT_KEYS: Readonly<Record<PaymentMethod, AppMessageKey>> = { card: "metrics.payment.card", cash: "metrics.payment.cash", transfer: "metrics.payment.transfer", giftCard: "metrics.payment.giftCard" };
export const STATUS_KEYS: Readonly<Record<AppointmentStatus, AppMessageKey>> = { completed: "metrics.status.completed", pendingCollection: "metrics.status.pendingCollection", cancelled: "metrics.status.cancelled", noShow: "metrics.status.noShow" };
/** Solo lo malo lleva color propio. */
export const STATUS_TONE: Partial<Record<AppointmentStatus, ChartTone>> = { noShow: "negative" };
export const METHOD_KEYS: Readonly<Record<BookingMethod, AppMessageKey>> = { internal: "metrics.method.internal", online: "metrics.method.online", walkIn: "metrics.method.walkIn" };
export const DAYPART_KEYS: Readonly<Record<Daypart, { label: AppMessageKey; hint: AppMessageKey }>> = {
  morning: { label: "metrics.daypart.morning", hint: "metrics.daypart.morningHint" },
  afternoon: { label: "metrics.daypart.afternoon", hint: "metrics.daypart.afternoonHint" },
  evening: { label: "metrics.daypart.evening", hint: "metrics.daypart.eveningHint" },
};
export const CLIENT_TYPE_KEYS: Readonly<Record<ClientType, AppMessageKey>> = { new: "metrics.clientType.new", retainedNew: "metrics.clientType.retainedNew", repeat: "metrics.clientType.repeat", recovered: "metrics.clientType.recovered" };
export const FREQUENCY_KEYS: Readonly<Record<VisitFrequency, AppMessageKey>> = { weekly: "metrics.frequency.weekly", biweekly: "metrics.frequency.biweekly", monthly: "metrics.frequency.monthly", occasional: "metrics.frequency.occasional" };
/** El origen del cliente, como en su ficha. */
export const ORIGIN_KEYS: Readonly<Record<string, AppMessageKey | undefined>> = {
  instagram: "customers.origin.instagram",
  google: "customers.origin.google",
  facebook: "customers.origin.facebook",
  tiktok: "customers.origin.tiktok",
  referral: "customers.origin.referral",
  walkin: "customers.origin.walkin",
  other: "customers.origin.other",
  unknown: "customers.origin.none",
};
