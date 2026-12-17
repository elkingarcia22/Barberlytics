import * as React from "react";
import { PortalContainerProvider } from "@/components/ui/portal-container";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useLocalizer } from "@/i18n";
import { entriesByGroup, type DocEntry, type DocGroup } from "../registry";
import { defaultValues } from "../components/knobValues";
import { routeToHash } from "../router";
import { DosChip } from "./dos/DosDocLayout";
import "./dos/dos.css";

/** Cuántas etiquetas se ven antes de «Ver todas». */
const TOP_TAGS = 10;

const STATUS_LABEL: Record<NonNullable<DocEntry["status"]>, string> = { stable: "Estable", beta: "Beta", legacy: "Heredado" };

/** La muestra de la tarjeta: la primera variante visual, el playground con sus valores por defecto o el primer ejemplo. */
function renderSample(entry: DocEntry): React.ReactNode {
  const variant = entry.visual?.variants?.items[0];
  if (variant) return variant.render();
  if (entry.playground) return entry.playground.render(defaultValues(entry.playground.controls) as Parameters<typeof entry.playground.render>[0]);
  return entry.examples[0]?.render() ?? null;
}

/** Si una muestra falla (le falta un proveedor, por ejemplo), la tarjeta enseña la inicial y sigue. */
class SampleBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** La muestra se monta solo cuando la tarjeta se acerca a la pantalla: un grupo grande no pinta cuarenta componentes de golpe. */
function useNearScreen<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [near, setNear] = React.useState(false);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || near) return;
    const observer = new IntersectionObserver(
      (records) => {
        if (records.some((record) => record.isIntersecting)) setNear(true);
      },
      { rootMargin: "300px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);
  return { ref, near };
}

function Initial({ name }: { name: string }) {
  return <span className="font-heading text-5xl font-bold text-text-muted/50">{name.charAt(0)}</span>;
}

/** La miniatura viva: el componente real a escala, sin poder tocarlo, con sus ventanas encerradas en el marco. */
function LiveThumb({ entry }: { entry: DocEntry }) {
  const { ref, near } = useNearScreen<HTMLDivElement>();
  const [container, setContainer] = React.useState<HTMLElement | null>(null);
  return (
    <div ref={ref} className="docs-preview relative h-44 overflow-hidden bg-background [transform:translateZ(0)]">
      <div ref={setContainer} className="absolute inset-0" />
      <div inert aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
        {near ? (
          <div className="flex w-[160%] shrink-0 scale-[0.625] justify-center transition-transform duration-500 ease-out-expo group-hover:scale-[0.66] motion-reduce:transition-none">
            <PortalContainerProvider value={container}>
              <SampleBoundary fallback={<Initial name={entry.name} />}>{renderSample(entry)}</SampleBoundary>
            </PortalContainerProvider>
          </div>
        ) : (
          <Initial name={entry.name} />
        )}
      </div>
    </div>
  );
}

function EntryCard({ entry, index }: { entry: DocEntry; index: number }) {
  const tr = useLocalizer();
  return (
    <a
      href={routeToHash({ kind: "component", id: entry.id })}
      className="dos-rise group flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-card/80 shadow-card transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
    >
      <LiveThumb entry={entry} />
      <div className="flex flex-1 flex-col gap-2 border-t border-border/60 p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="truncate font-heading text-lg font-bold tracking-tight text-text-primary">{entry.name}</h2>
          <span className="flex shrink-0 items-center gap-2">
            {entry.status && entry.status !== "stable" && <span className="text-[11px] font-medium text-warning-text">{STATUS_LABEL[entry.status]}</span>}
            <ThemaIcon name="arrowRight" size="sm" tone="muted" className="transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </span>
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-text-secondary">{tr(entry.description)}</p>
        {entry.tags && entry.tags.length > 0 && <p className="mt-auto truncate pt-1 font-mono text-[11px] text-text-muted">{entry.tags.slice(0, 4).join(" · ")}</p>}
      </div>
    </a>
  );
}

function matches(entry: DocEntry, query: string, description: string) {
  if (!query) return true;
  const haystack = [entry.name, entry.id, description, ...(entry.tags ?? [])].join(" ").toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export function GroupPage({ group }: { group: DocGroup }) {
  const tr = useLocalizer();
  const entries = React.useMemo(() => entriesByGroup(group.id), [group.id]);
  const [query, setQuery] = React.useState("");
  const [tag, setTag] = React.useState<string | null>(null);
  const [allTags, setAllTags] = React.useState(false);

  const tags = React.useMemo(() => {
    const counts = new Map<string, number>();
    entries.forEach((entry) => entry.tags?.forEach((item) => counts.set(item, (counts.get(item) ?? 0) + 1)));
    return [...counts.entries()].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [entries]);
  const visibleTags = allTags ? tags : tags.slice(0, TOP_TAGS);

  const filtered = entries.filter((entry) => (!tag || entry.tags?.includes(tag)) && matches(entry, query.trim(), tr(entry.description)));
  const beta = entries.filter((entry) => entry.status === "beta").length;

  return (
    <div className="pb-16" key={group.id}>
      <header className="mb-8 pt-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="dos-rise font-heading text-[clamp(2.2rem,1.5rem+2vw,3.25rem)] font-bold leading-none tracking-[-0.035em] text-text-primary" style={{ "--i": 0 } as React.CSSProperties}>
            {tr(group.label)}
          </h1>
          <div className="dos-rise flex flex-wrap items-center gap-2" style={{ "--i": 1 } as React.CSSProperties}>
            <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>{entries.length} componentes</DosChip>
            {beta > 0 && <DosChip>{beta} en beta</DosChip>}
          </div>
        </div>
        <p className="dos-rise mt-3 max-w-3xl text-base text-text-secondary" style={{ "--i": 2 } as React.CSSProperties}>
          {tr(group.description)}
        </p>
      </header>

      <div className="sticky top-0 z-sticky -mx-4 mb-8 space-y-3 border-b border-border/60 bg-background/85 px-4 py-3 backdrop-blur-xl">
        <label className="dos-search relative flex h-11 max-w-md items-center gap-2 rounded-full border border-border/60 bg-surface px-4">
          <ThemaIcon name="search" size="sm" tone="muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Buscar en ${tr(group.label)}…`}
            aria-label={`Buscar en ${tr(group.label)}`}
            className="h-full min-w-0 flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
          />
        </label>
        {tags.length > 0 && (
          <div className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Filtrar por etiqueta">
            <TagButton active={tag === null} onClick={() => setTag(null)}>
              Todas
            </TagButton>
            {visibleTags.map(([item, count]) => (
              <TagButton key={item} active={tag === item} onClick={() => setTag(tag === item ? null : item)}>
                {item}
                <span className="ml-1 opacity-60">{count}</span>
              </TagButton>
            ))}
            {tags.length > TOP_TAGS && (
              <button type="button" onClick={() => setAllTags((value) => !value)} className="shrink-0 whitespace-nowrap px-2 text-xs font-medium text-primary hover:underline">
                {allTags ? "Ver menos" : `Ver todas (${tags.length})`}
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((entry, index) => (
            <EntryCard key={entry.id} entry={entry} index={index} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <ThemaIcon name="search" size="lg" tone="muted" />
          <p className="text-text-secondary">
            {entries.length === 0 ? "Este grupo todavía no tiene componentes documentados." : `Nada coincide con «${query}»${tag ? ` y la etiqueta «${tag}»` : ""}.`}
          </p>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setTag(null);
              }}
              className="text-sm font-medium text-primary hover:underline"
            >
              Quitar filtros
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function TagButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active ? "bg-primary text-primary-foreground" : "bg-surface-muted text-text-secondary hover:text-text-primary"
      )}
    >
      {children}
    </button>
  );
}
