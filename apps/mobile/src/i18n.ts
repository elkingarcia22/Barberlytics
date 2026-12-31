import { bookEn } from "@/app/i18n/book/book.en";
import { bookEs } from "@/app/i18n/book/book.es";
import { loyaltyEn } from "@/app/i18n/book/loyalty.en";
import { loyaltyEs } from "@/app/i18n/book/loyalty.es";
import { satisfactionEn } from "@/app/i18n/book/satisfaction.en";
import { satisfactionEs } from "@/app/i18n/book/satisfaction.es";
import { calendarEn } from "@/app/i18n/calendar/calendar.en";
import { calendarEs } from "@/app/i18n/calendar/calendar.es";
import { calendarCheckoutEn } from "@/app/i18n/calendar/checkout.en";
import { calendarCheckoutEs } from "@/app/i18n/calendar/checkout.es";
import { calendarCreateEn } from "@/app/i18n/calendar/create.en";
import { calendarCreateEs } from "@/app/i18n/calendar/create.es";
import { calendarDayPanelEn } from "@/app/i18n/calendar/dayPanel.en";
import { calendarDayPanelEs } from "@/app/i18n/calendar/dayPanel.es";
import { calendarPanelEn } from "@/app/i18n/calendar/panel.en";
import { calendarPanelEs } from "@/app/i18n/calendar/panel.es";
import { calendarTimeOffEn } from "@/app/i18n/calendar/timeOff.en";
import { calendarTimeOffEs } from "@/app/i18n/calendar/timeOff.es";
import { campaignsEn } from "@/app/i18n/campaigns/campaigns.en";
import { campaignsEs } from "@/app/i18n/campaigns/campaigns.es";
import { customersEn } from "@/app/i18n/customers/customers.en";
import { customersEs } from "@/app/i18n/customers/customers.es";
import { expenseCategoriesEn } from "@/app/i18n/expenses/categories.en";
import { expenseCategoriesEs } from "@/app/i18n/expenses/categories.es";
import { monthGoalEn } from "@/app/i18n/metrics/goal.en";
import { monthGoalEs } from "@/app/i18n/metrics/goal.es";
import { metricsEn } from "@/app/i18n/metrics/metrics.en";
import { metricsEs } from "@/app/i18n/metrics/metrics.es";
import { notificationsEn } from "@/app/i18n/notifications/notifications.en";
import { notificationsEs } from "@/app/i18n/notifications/notifications.es";
import { payrollEn } from "@/app/i18n/payroll/payroll.en";
import { payrollEs } from "@/app/i18n/payroll/payroll.es";
import { reviewEn } from "@/app/i18n/review/review.en";
import { reviewEs } from "@/app/i18n/review/review.es";
import { transactionsEn } from "@/app/i18n/transactions/transactions.en";
import { transactionsEs } from "@/app/i18n/transactions/transactions.es";
import type { AppMessageKey } from "@/app/i18n/types";
import { resolveLocalized, type Localized } from "@/i18n/localized";
import type { LocaleId } from "@/i18n/locales";
import { translate, type MessageParams } from "@/i18n/translate";
import { APP_LOCALE } from "~/l10n/locale";

const LOCALE: LocaleId = APP_LOCALE;

/** Resuelve un texto con dos idiomas (`{ es, en }`) al del teléfono. */
export const tr = <T,>(value: Localized<T>): T => resolveLocalized(value, LOCALE);

/** De los diccionarios de la web, los de los módulos que la app ya tiene. Un módulo nuevo suma aquí el suyo. */
const APP_MESSAGES = {
  es: { ...bookEs, ...loyaltyEs, ...satisfactionEs, ...campaignsEs, ...customersEs, ...calendarEs, ...calendarPanelEs, ...calendarCreateEs, ...calendarCheckoutEs, ...calendarTimeOffEs, ...calendarDayPanelEs, ...transactionsEs, ...reviewEs, ...expenseCategoriesEs, ...payrollEs, ...monthGoalEs, ...notificationsEs, ...metricsEs },
  en: { ...bookEn, ...loyaltyEn, ...satisfactionEn, ...campaignsEn, ...customersEn, ...calendarEn, ...calendarPanelEn, ...calendarCreateEn, ...calendarCheckoutEn, ...calendarTimeOffEn, ...calendarDayPanelEn, ...transactionsEn, ...reviewEn, ...expenseCategoriesEn, ...payrollEn, ...monthGoalEn, ...notificationsEn, ...metricsEn },
};

/** El mismo texto que en la web, por su clave: así un cliente «Se está yendo» en las dos. */
export const t = (key: AppMessageKey, params?: MessageParams): string => translate(LOCALE, key, APP_MESSAGES, params);
