import * as React from "react";
import type { SearchEngine } from "@/components/search";
import type { LocaleId } from "@/i18n";
import type { DocsSearch } from "./docsSearch";

/** Van de lo puntual a la pregunta entera: enseñan hasta dónde llega el buscador. */
export const SEARCH_EXAMPLES: readonly string[] = [
  "¿Cuánto mide un botón en iPhone?",
  "Diferencia entre modal y cajón",
  "Qué pasa con una tabla en el celular",
  "Cuándo vibra el teléfono",
  "¿Puedo usar un color hex?",
];

const NOTHING = { groups: [] };

/**
 * El motor de la doc, listo para `GlobalSearch`. El índice (miles de textos) se carga aparte y se arma
 * al abrir la búsqueda por primera vez, así no pesa al entrar.
 */
export function createDocsEngine(locale: LocaleId, showcase: boolean): SearchEngine {
  let index: DocsSearch | undefined;
  let loading: Promise<void> | undefined;
  return {
    search: (query) => index?.search(query) ?? NOTHING,
    find: (id) => index?.find(id),
    load: () => {
      loading ??= import("./docsSearch").then(
        (module) => {
          index = module.createDocsSearch(locale, showcase);
        },
        (error: unknown) => {
          // Un intento fallido no se queda guardado: el siguiente vuelve a pedirlo.
          loading = undefined;
          throw error;
        }
      );
      return loading;
    },
    // La vitrina solo abre unas cuantas páginas: las preguntas de muestra llevarían a otras.
    examples: showcase ? undefined : SEARCH_EXAMPLES,
  };
}

const engines = new Map<string, SearchEngine>();

/** Uno por idioma y modo: la cabecera y la portada comparten el índice. */
export function useDocsEngine(locale: LocaleId, showcase: boolean): SearchEngine {
  return React.useMemo(() => {
    const key = `${locale}:${showcase}`;
    const engine = engines.get(key) ?? createDocsEngine(locale, showcase);
    engines.set(key, engine);
    return engine;
  }, [locale, showcase]);
}
