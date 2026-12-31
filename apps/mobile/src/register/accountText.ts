import type { IconName } from "@/icons/iconTypes";
import { ACCOUNT_STATUS_KEYS, METHOD_KEYS, refundableOf, type Account, type AccountStatus } from "@/features/transactions/types";
import { clock } from "~/agenda/agendaText";
import { t } from "~/i18n";
import type { IconTileTone, StatusStyle } from "~/vaho/data-display";

/** Cómo se dice una cuenta en la app. */

export const ACCOUNT_LOOK: Readonly<Record<AccountStatus, { icon: IconName; tone: IconTileTone; badge: StatusStyle }>> = {
  open: { icon: "wallet", tone: "warning", badge: { variant: "warning", label: t(ACCOUNT_STATUS_KEYS.open) } },
  paid: { icon: "check", tone: "positive", badge: { variant: "positive", label: t(ACCOUNT_STATUS_KEYS.paid) } },
  refunded: { icon: "rotateLeft", tone: "neutral", badge: { variant: "info", label: t(ACCOUNT_STATUS_KEYS.refunded) } },
  void: { icon: "close", tone: "neutral", badge: { variant: "neutral", label: t(ACCOUNT_STATUS_KEYS.void) } },
};

export const accountName = (account: Account): string => account.client?.name ?? t(account.imported ? "transactions.imported.withoutClient" : "transactions.counterSale");

export const methodText = (account: Account): string => (account.method ? t(METHOD_KEYS[account.method]) : t(ACCOUNT_STATUS_KEYS[account.status]));

/** «3:30 p. m. · Efectivo · Andrés». El estado va escrito: el color del icono no lo dice todo. */
export const accountLine = (account: Account): string =>
  [clock(new Date(account.date)), account.status === "paid" ? methodText(account) : t(ACCOUNT_STATUS_KEYS[account.status]), account.barber?.split(" ")[0]].filter(Boolean).join(" · ");

/** Se cobra lo que ya empezó: a una cita de más tarde no se le pide la plata desde la caja. */
export const isChargeable = (account: Account, now: Date): boolean =>
  account.status === "open" && account.balance > 0 && account.appointmentId !== null && (new Date(account.date) <= now || account.appointmentStatus === "arrived" || account.appointmentStatus === "seated");

/** Queda algo que devolver: dinero, o lo suyo con lo que pagó. */
export const isRefundable = (account: Account): boolean =>
  account.appointmentId !== null && account.method !== null && (refundableOf(account) > 0 || (account.covered > 0 && !account.coveredReturned));

/** Lo último primero. Se comparan fechas, no textos: las citas llegan en hora local y las ventas en UTC. */
export const byNewest = (accounts: readonly Account[]): Account[] => [...accounts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
