import * as React from "react";
import type { SearchEngine } from "@/components/search";
import type { LocaleId } from "@/i18n";
import { reportQuestion } from "./reportQuestion";
import type { DocsSearch } from "./docsSearch";

/** Como preguntaría quien llega hoy: enseñan que se puede escribir la pregunta entera. */
export const SEARCH_EXAMPLES: readonly string[] = [
  "No conozco el sistema, ¿por dónde empiezo?",
  "¿Cómo importo una tabla?",
  "¿Qué botón uso?",
  "Reglas de los formularios",
  "¿Qué pasa si pongo dos botones primarios?",
];
export const SEARCH_EXAMPLES_EN: readonly string[] = [
  "I don't know the system. Where do I start?",
  "How do I import a table?",
  "Which button should I use?",
  "What are the rules for forms?",
  "What happens if I use two primary buttons?",
];

/** La cabecera y la portada recuerdan lo mismo. */
export const DOCS_RECENTS_KEY = "vaho.docs.recents";

const NOTHING = { groups: [] };

/** Lo que se espera al entrar antes de adelantar trabajo: primero se pinta la página. */
const WARM_DELAY_MS = 1500;
/** Con la página ocupada, lo más que espera cada rato. */
const IDLE_TIMEOUT_MS = 200;

/** Cuando el navegador no tiene nada que hacer. Safari no lo avisa: ahí se deja un respiro fijo. */
const whenIdle = (): Promise<void> =>
  new Promise((resolve) => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(() => resolve(), { timeout: IDLE_TIMEOUT_MS });
    else setTimeout(resolve, 16);
  });

/** Con el ahorro de datos puesto no se baja nada que no se haya pedido. */
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

interface DocsEngine extends SearchEngine {
  /** Lo va preparando en los ratos libres, para que al abrir ya esté. */
  warm: () => void;
}

/**
 * El motor de la doc, listo para `GlobalSearch`. El índice (miles de textos) se carga aparte y se arma
 * en los ratos libres; si se abre la búsqueda antes de que termine, sigue a toda marcha.
 */
export function createDocsEngine(locale: LocaleId, showcase: boolean): DocsEngine {
  let index: DocsSearch | undefined;
  let loading: Promise<void> | undefined;
  let isWanted = false;
  const prepare = () => {
    loading ??= import("./docsSearch")
      .then(async ({ breathe, prepareDocsSearch }) => {
        index = await prepareDocsSearch(locale, showcase, () => (isWanted ? breathe() : whenIdle()));
      })
      .catch((error: unknown) => {
        // Un intento fallido no se queda guardado: el siguiente vuelve a pedirlo.
        loading = undefined;
        throw error;
      });
    return loading;
  };
  return {
    search: (query) => index?.search(query) ?? NOTHING,
    find: (id) => index?.find(id),
    load: () => {
      isWanted = true;
      return prepare();
    },
    // Si falla aquí nadie lo ha pedido todavía: al abrir la búsqueda se intenta otra vez.
    warm: () => void prepare().catch(() => undefined),
    // La vitrina solo abre unas cuantas páginas: las preguntas de muestra llevarían a otras.
    examples: showcase ? undefined : locale === "en" ? SEARCH_EXAMPLES_EN : SEARCH_EXAMPLES,
    // La vitrina es para gente de fuera: de ahí no se guarda nada.
    report: showcase ? undefined : reportQuestion,
  };
}

const engines = new Map<string, DocsEngine>();

/** Uno por idioma y modo: la cabecera y la portada comparten el índice. */
export function useDocsEngine(locale: LocaleId, showcase: boolean): SearchEngine {
  const engine = React.useMemo(() => {
    const key = `${locale}:${showcase}`;
    const known = engines.get(key) ?? createDocsEngine(locale, showcase);
    engines.set(key, known);
    return known;
  }, [locale, showcase]);

  React.useEffect(() => {
    if (savesData()) return;
    const timer = setTimeout(engine.warm, WARM_DELAY_MS);
    return () => clearTimeout(timer);
  }, [engine]);

  return engine;
}
