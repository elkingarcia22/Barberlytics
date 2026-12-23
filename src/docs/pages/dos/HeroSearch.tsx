import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Kbd } from "@/components/ui/kbd";
import type { SearchHit, SearchOutcome } from "@/components/search";
import { useSearchEngine } from "@/components/search";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useDocsEngine } from "../../search/useDocsSearch";
import { useShowcaseMode } from "../../showcase";

/**
 * La entrada principal de la portada: el mismo buscador de la cabecera (`docs/search`), en grande.
 * Escribe solo sus ejemplos mientras espera, abre los resultados al teclear y se maneja con ↑ ↓ Enter.
 */
const EXAMPLES = ["un botón primario", "cuánto mide un botón en iPhone", "la agenda del día", "modal o cajón", "cuándo vibra el teléfono", "el logo"];
const MAX_HITS = 7;
const AREA_ICON: Readonly<Record<string, IconName>> = { movil: "phone", fundamentos: "palette", guias: "book", componentes: "layers", respuestas: "sparkles", referencia: "search" };

interface Row {
  hit: SearchHit;
  icon: IconName;
  area: string;
}

/** Lo mejor de cada grupo, con la respuesta delante si se preguntó algo. */
function toRows({ answer, groups }: SearchOutcome): Row[] {
  const rows = groups.flatMap((group) => group.hits.slice(0, 3).map((hit) => ({ hit, icon: AREA_ICON[group.id] ?? "layers", area: group.label })));
  const first: Row[] = answer ? [{ hit: { ...answer.source, title: answer.title, snippet: answer.text }, icon: "sparkles", area: "Respuesta" }] : [];
  return [...first, ...rows.filter((row) => row.hit.id !== answer?.source.id)].slice(0, MAX_HITS);
}

/** El texto de ejemplo que se escribe y se borra solo. */
function useTypewriter(active: boolean): string {
  const reduced = useReducedMotion();
  const [text, setText] = React.useState("");
  const isRunning = active && !reduced;
  React.useEffect(() => {
    if (!isRunning) return;
    let word = 0;
    let char = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const target = EXAMPLES[word];
      char += deleting ? -1 : 1;
      setText(target.slice(0, char));
      let delay = deleting ? 28 : 62;
      if (!deleting && char === target.length) {
        deleting = true;
        delay = 1700;
      } else if (deleting && char === 0) {
        deleting = false;
        word = (word + 1) % EXAMPLES.length;
        delay = 280;
      }
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, 900);
    return () => window.clearTimeout(timer);
  }, [isRunning]);
  return isRunning ? text : EXAMPLES[0];
}

export interface HeroSearchProps {
  className?: string;
  /** Estilo extra para la caja del buscador. */
  style?: React.CSSProperties;
}

export const HeroSearch = React.forwardRef<HTMLDivElement, HeroSearchProps>(function HeroSearch({ className, style }, ref) {
  const { locale } = useLocale();
  const engine = useDocsEngine(locale, useShowcaseMode());
  const [query, setQuery] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();
  const found = useSearchEngine(engine, focused, query.trim());
  const results = React.useMemo(() => toRows(found.outcome), [found.outcome]);
  const example = useTypewriter(query === "" && !focused);
  const isOpen = focused && query.trim() !== "" && found.isReady;

  // «/» desde cualquier punto de la portada enfoca el buscador.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable]")) return;
      event.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (row: Row | undefined) => row?.hit.onSelect();

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => Math.min(value + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => Math.max(value - 1, 0));
    } else if (event.key === "Enter") {
      go(results[active]);
    } else if (event.key === "Escape") {
      setQuery("");
      input.current?.blur();
    }
  };

  return (
    <div className={cn("relative w-full", className)}>
      <div ref={ref} style={style} className="dos-search relative flex h-16 items-center gap-3 rounded-full bg-card/90 px-6 backdrop-blur-xl sm:h-[72px]">
        <ThemaIcon name="search" className="size-5 shrink-0 text-text-muted" />
        <div className="relative min-w-0 flex-1">
          <input
            ref={input}
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={isOpen && results[active] ? `${listId}-${active}` : undefined}
            aria-label="Buscar en el sistema de diseño"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 120)}
            onKeyDown={onKeyDown}
            className="peer h-12 w-full bg-transparent text-lg text-text-primary outline-none placeholder:text-transparent sm:text-xl"
            placeholder="Busca o pregunta algo"
          />
          {query === "" && (
            <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-lg text-text-muted sm:text-xl">
              Busca {example}
              <span className="dos-caret ml-0.5 inline-block h-6 w-[2px] rounded-full bg-primary" />
            </span>
          )}
        </div>
        <span className="hidden items-center gap-1 sm:flex">
          <Kbd>/</Kbd>
        </span>
      </div>

      {isOpen && (
        <ul
          id={listId}
          role="listbox"
          className="dos-rise absolute inset-x-0 top-full z-popover mt-3 overflow-hidden rounded-3xl border border-border/60 bg-popover/95 p-2 text-left shadow-premium backdrop-blur-xl"
        >
          {results.length === 0 && <li className="px-4 py-6 text-center text-sm text-text-muted">Nada con «{query}». Prueba con menos palabras.</li>}
          {results.map(({ hit, icon, area }, i) => (
            <li
              key={hit.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(event) => {
                event.preventDefault();
                go(results[i]);
              }}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition-colors",
                i === active ? "bg-primary/10" : "hover:bg-muted"
              )}
            >
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", i === active ? "bg-primary text-primary-foreground" : "bg-surface-subtle text-text-secondary")}>
                <ThemaIcon name={icon} className="text-current size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-text-primary">{hit.title}</span>
                </span>
                <span className={cn("block text-xs text-text-muted", area === "Respuesta" ? "line-clamp-3 whitespace-pre-line" : "truncate")}>{hit.snippet ?? hit.path?.join(" › ")}</span>
              </span>
              <span className="hidden shrink-0 text-xs text-text-muted sm:block">{hit.path?.[0] ?? area}</span>
              {i === active && <ThemaIcon name="arrowRight" className="size-4 shrink-0 text-primary" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
