import { createLocaleValue } from "@/i18n";

/** Los dos idiomas que hoy trae el sistema. */
export type DemoLocale = "es" | "en";

const noop = () => undefined;
/** Un valor de idioma propio de la demo: traduce con los catálogos reales sin tocar el idioma de quien mira. */
export const LOCAL = { es: createLocaleValue("es", noop), en: createLocaleValue("en", noop) } as const;

export const LOCALE_OPTIONS = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
];
