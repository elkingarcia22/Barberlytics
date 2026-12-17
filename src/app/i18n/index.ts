import type { AppMessages, LocaleId, MessageLoader } from "@/i18n";
import { appEs } from "./es";

/**
 * El diccionario de esta aplicación, listo para `<LocaleProvider messages={…} loadMessages={…}>`.
 *
 * Solo el español viaja con la app: es el idioma en que nace cada clave y el último recambio, así que
 * siempre hace falta. El inglés (~300 KB) se trae cuando alguien lo usa: antes iban los dos en el
 * paquete principal y quien trabaja en español descargaba y analizaba el otro sin leerlo nunca.
 *
 * El francés no está: el mecanismo ya lo habla —el selector lo ofrece y las
 * fechas y los números se formatean— y las cadenas caen al inglés mientras
 * nadie las escriba. Añadirlo es crear `fr.ts` y sumarlo a `LOADERS`.
 */
export const APP_MESSAGES: AppMessages = {
  es: appEs,
};

type Catalog = Readonly<Record<string, string>>;

const LOADERS: Partial<Record<LocaleId, () => Promise<Catalog>>> = {
  en: () => import("./en").then((module) => module.appEn),
};

const loaded = new Map<LocaleId, Catalog>();
const inFlight = new Map<LocaleId, Promise<unknown>>();

/** Trae el diccionario de un idioma (una sola vez). Sin cargador, o si ya está, no hace nada. */
export function loadAppMessages(locale: LocaleId): Promise<unknown> {
  const loader = LOADERS[locale];
  if (!loader || loaded.has(locale)) return Promise.resolve();
  let request = inFlight.get(locale);
  if (!request) {
    request = loader()
      .then((catalog) => {
        loaded.set(locale, catalog);
      })
      .finally(() => inFlight.delete(locale));
    inFlight.set(locale, request);
  }
  return request;
}

export const APP_MESSAGE_LOADER: MessageLoader = {
  peek: (locale) => loaded.get(locale),
  load: loadAppMessages,
};

export { appEs };
export type { AppMessageKey, AppMessageCatalog } from "./types";
export { useAppT } from "./useAppT";
