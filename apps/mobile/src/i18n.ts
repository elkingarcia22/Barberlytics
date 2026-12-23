import { getLocales } from "expo-localization";

import { bookEs } from "@/app/i18n/book/book.es";
import { calendarEs } from "@/app/i18n/calendar/calendar.es";
import { calendarCheckoutEs } from "@/app/i18n/calendar/checkout.es";
import { calendarCreateEs } from "@/app/i18n/calendar/create.es";
import { calendarPanelEs } from "@/app/i18n/calendar/panel.es";
import { calendarTimeOffEs } from "@/app/i18n/calendar/timeOff.es";
import { customersEs } from "@/app/i18n/customers/customers.es";
import { expenseCategoriesEs } from "@/app/i18n/expenses/categories.es";
import { monthGoalEs } from "@/app/i18n/metrics/goal.es";
import { payrollEs } from "@/app/i18n/payroll/payroll.es";
import { reviewEs } from "@/app/i18n/review/review.es";
import { transactionsEs } from "@/app/i18n/transactions/transactions.es";
import type { AppMessageKey } from "@/app/i18n/types";
import { resolveLocalized, type Localized } from "@/i18n/localized";
import { DEFAULT_LOCALE, isLocaleId, type LocaleId } from "@/i18n/locales";
import { translate, type MessageParams } from "@/i18n/translate";

/** El idioma del teléfono, si Vaho lo tiene; si no, el de la plataforma. */
export function deviceLocale(): LocaleId {
  const code = getLocales()[0]?.languageCode;
  return isLocaleId(code) ? code : DEFAULT_LOCALE;
}

// Hasta que las piezas tengan inglés, todo va en español, la lengua fuente: si las
// pestañas siguieran al teléfono, saldrían en inglés junto a pantallas en español.
const LOCALE: LocaleId = DEFAULT_LOCALE;

/** Resuelve un texto con dos idiomas (`{ es, en }`) al del teléfono. */
export const tr = <T,>(value: Localized<T>): T => resolveLocalized(value, LOCALE);

/** De los diccionarios de la web, los de los módulos que la app ya tiene. Un módulo nuevo suma aquí el suyo. */
const APP_MESSAGES = { es: { ...bookEs, ...customersEs, ...calendarEs, ...calendarPanelEs, ...calendarCreateEs, ...calendarCheckoutEs, ...calendarTimeOffEs, ...transactionsEs, ...reviewEs, ...expenseCategoriesEs, ...payrollEs, ...monthGoalEs } };

/** El mismo texto que en la web, por su clave: así un cliente «Se está yendo» en las dos. */
export const t = (key: AppMessageKey, params?: MessageParams): string => translate(LOCALE, key, APP_MESSAGES, params);
