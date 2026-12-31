import * as React from "react";
import { GlobalSearch } from "@/components/search";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useLocale } from "@/i18n";
import { DOCS_RECENTS_KEY, useDocsEngine } from "../../search/useDocsSearch";
import { useShowcaseMode } from "../../showcase";

/**
 * La entrada principal de la portada: la búsqueda de la cabecera, en grande y en su sitio. Se escribe en el campo y
 * los resultados salen debajo, con el mismo motor. Mientras espera escribe solo sus ejemplos.
 */
const EXAMPLES = {
  es: ["Busca un botón primario", "Busca cuánto mide un botón en iPhone", "Busca la agenda del día", "Busca modal o cajón", "Busca cuándo vibra el teléfono", "Busca el logo"],
  en: ["Search for a primary button", "Search for button size on iPhone", "Search for the day's schedule", "Search for modal or drawer", "Search for when the phone vibrates", "Search for the logo"],
} as const;

/** El texto de ejemplo que se escribe y se borra solo. */
function useTypewriter(examples: readonly string[]): string {
  const reduced = useReducedMotion();
  const [text, setText] = React.useState("");
  React.useEffect(() => {
    if (reduced) return;
    let word = 0;
    let char = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const target = examples[word];
      char += deleting ? -1 : 1;
      setText(target.slice(0, char));
      let delay = deleting ? 28 : 62;
      if (!deleting && char === target.length) {
        deleting = true;
        delay = 1700;
      } else if (deleting && char === 0) {
        deleting = false;
        word = (word + 1) % examples.length;
        delay = 280;
      }
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, 900);
    return () => window.clearTimeout(timer);
  }, [examples, reduced]);
  return reduced ? examples[0] : text;
}

/** El ejemplo que se escribe solo, con su cursor. Aparte, para que cada letra no vuelva a pintar la búsqueda. */
function TypedExample({ examples }: { examples: readonly string[] }) {
  return (
    <>
      {useTypewriter(examples)}
      <span className="dos-caret ml-0.5 inline-block h-6 w-[2px] rounded-full bg-primary" />
    </>
  );
}

export function HeroSearch() {
  const { t, locale } = useLocale();
  const engine = useDocsEngine(locale, useShowcaseMode());
  return (
    <GlobalSearch
      variant="inline"
      hasShortcut
      engine={engine}
      recentsKey={DOCS_RECENTS_KEY}
      placeholder={t("docs.searchPlaceholder")}
      idleHint={<TypedExample examples={locale === "en" ? EXAMPLES.en : EXAMPLES.es} />}
      className="dos-search"
    />
  );
}
