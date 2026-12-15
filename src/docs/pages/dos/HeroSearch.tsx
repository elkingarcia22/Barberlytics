import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Kbd } from "@/components/ui/kbd";
import { resolveLocalized, useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ALL_ENTRIES, findGroup } from "../../registry";
import { FOUNDATION_PAGES } from "../../foundationPages";
import { GUIDE_PAGES } from "../../guidePages";
import { routeToHash, type DocsRoute } from "../../router";

/**
 * La entrada principal de la portada: un buscador grande sobre el sistema entero (componentes,
 * fundamentos y guías). Escribe solo sus ejemplos mientras espera, abre los resultados al
 * teclear y se maneja con ↑ ↓ Enter. Lo que ya tiene página en el diseño nuevo abre esa página.
 */
interface Hit {
  id: string;
  title: string;
  meta: string;
  hint: string;
  hash: string;
  haystack: string;
}

/** Lo que ya existe en el diseño nuevo: el buscador lleva ahí. */
const DOS_ROUTES: Record<string, DocsRoute> = {
  "component:button": { kind: "dos", id: "boton" },
  "foundation:colors": { kind: "dos", id: "color" },
  "foundation:brand": { kind: "dos", id: "marca" },
};

const EXAMPLES = ["un botón primario", "el color de marca", "la agenda del día", "un drawer", "algo con IA", "el logo"];
const SUGGESTIONS = ["botón", "color", "agenda", "drawer", "IA", "marca"];

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

function useIndex(): Hit[] {
  const { locale } = useLocale();
  return React.useMemo(() => {
    const tr = <T,>(value: Parameters<typeof resolveLocalized<T>>[0]) => resolveLocalized(value, locale);
    const hashOf = (key: string, fallback: DocsRoute) => routeToHash(DOS_ROUTES[key] ?? fallback);
    return [
      ...FOUNDATION_PAGES.map((page) => ({
        id: `foundation:${page.id}`,
        title: tr(page.label),
        meta: "Fundamento",
        hint: tr(page.description),
        hash: hashOf(`foundation:${page.id}`, { kind: "foundation", id: page.id }),
        haystack: normalize(`${tr(page.label)} ${tr(page.description)} ${page.id}`),
      })),
      ...GUIDE_PAGES.map((page) => ({
        id: `guide:${page.id}`,
        title: tr(page.label),
        meta: "Guía",
        hint: tr(page.description),
        hash: routeToHash({ kind: "guide", id: page.id }),
        haystack: normalize(`${tr(page.label)} ${tr(page.description)}`),
      })),
      ...ALL_ENTRIES.map((entry) => ({
        id: `component:${entry.id}`,
        title: entry.name,
        meta: tr(findGroup(entry.group)?.label ?? entry.group),
        hint: tr(entry.description),
        hash: hashOf(`component:${entry.id}`, { kind: "component", id: entry.id }),
        haystack: normalize(`${entry.name} ${entry.id} ${(entry.tags ?? []).join(" ")} ${tr(entry.description)}`),
      })),
    ];
  }, [locale]);
}

function search(index: Hit[], query: string): Hit[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  // Sinónimos del oficio y del idioma: «botón» encuentra Button, «agenda» la familia de agenda.
  const expand: Record<string, string> = { boton: "button", color: "color", marca: "brand logo", agenda: "schedul calendar", ia: "ai" };
  const scored = index
    .map((hit) => {
      let score = 0;
      for (const word of words) {
        const alternatives = [word, ...(expand[word]?.split(" ") ?? [])];
        const title = normalize(hit.title);
        const best = Math.max(
          ...alternatives.map((alt) => (title.startsWith(alt) ? 6 : title.includes(alt) ? 4 : hit.haystack.includes(alt) ? 1 : 0))
        );
        if (best === 0) return null;
        score += best;
      }
      return { hit, score: score + (hit.hash.startsWith("#/dos") ? 2 : 0) };
    })
    .filter((item): item is { hit: Hit; score: number } => item !== null)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, 7).map((item) => item.hit);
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
  /** Estilo de recorte para la propuesta de la pasada (usa `--cut`). */
  style?: React.CSSProperties;
}

export const HeroSearch = React.forwardRef<HTMLDivElement, HeroSearchProps>(function HeroSearch({ className, style }, ref) {
  const index = useIndex();
  const [query, setQuery] = React.useState("");
  const [focused, setFocused] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();
  const results = React.useMemo(() => search(index, query), [index, query]);
  const example = useTypewriter(query === "" && !focused);
  const isOpen = focused && query.trim() !== "";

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

  const go = (hit: Hit | undefined) => {
    if (!hit) return;
    window.location.hash = hit.hash;
  };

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
      <div ref={ref} style={style} className="dos-search relative flex h-16 items-center gap-3 rounded-full bg-surface/90 px-6 backdrop-blur-xl sm:h-[72px]">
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
            placeholder="Busca un componente, un color, una regla…"
          />
          {query === "" && (
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-lg text-text-muted sm:text-xl">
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
          {results.length === 0 && <li className="px-4 py-6 text-center text-sm text-text-muted">Nada con «{query}». Prueba con «botón» o «color».</li>}
          {results.map((hit, i) => (
            <li
              key={hit.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(event) => {
                event.preventDefault();
                go(hit);
              }}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 transition-colors",
                i === active ? "bg-primary/10" : "hover:bg-muted"
              )}
            >
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", i === active ? "bg-primary text-primary-foreground" : "bg-surface-subtle text-text-secondary")}>
                <ThemaIcon name={hit.meta === "Fundamento" ? "palette" : hit.meta === "Guía" ? "book" : "layers"} className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-semibold text-text-primary">{hit.title}</span>
                  {hit.hash.startsWith("#/dos") && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">Nuevo</span>}
                </span>
                <span className="block truncate text-xs text-text-muted">{hit.hint}</span>
              </span>
              <span className="hidden shrink-0 text-xs text-text-muted sm:block">{hit.meta}</span>
              {i === active && <ThemaIcon name="arrowRight" className="size-4 shrink-0 text-primary" />}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <span className="text-sm text-text-muted">Prueba con</span>
        {SUGGESTIONS.map((word, i) => (
          <button
            key={word}
            type="button"
            style={{ "--i": i + 6 } as React.CSSProperties}
            onClick={() => {
              setQuery(word);
              setActive(0);
              input.current?.focus();
            }}
            className="dos-rise rounded-full border border-border/70 bg-surface/70 px-3.5 py-1.5 text-sm font-medium text-text-secondary backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  );
});
