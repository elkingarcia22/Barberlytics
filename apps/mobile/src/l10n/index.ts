import en from "./en.json";
import { APP_LOCALE, type AppLocale } from "./locale";

const ENGLISH: Readonly<Record<string, string>> = en;

/** El texto en el idioma de la app, con sus huecos puestos. Sin inglés escrito, sale el español. */
export function textIn(locale: AppLocale, spanish: string, params?: Readonly<Record<string, unknown>>): string {
  const text = locale === "en" ? (ENGLISH[spanish] ?? spanish) : spanish;
  return params ? text.replace(/\{(\w+)\}/g, (hole, name: string) => (name in params ? String(params[name]) : hole)) : text;
}

/** No se escribe a mano: lo pone `scripts/spanish-text.cjs` alrededor de cada texto al compilar. */
export const s = (spanish: string, params?: Readonly<Record<string, unknown>>): string => textIn(APP_LOCALE, spanish, params);
