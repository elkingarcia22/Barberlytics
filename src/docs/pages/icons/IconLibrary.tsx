import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { iconRegistry, ThemaIcon, type IconName } from "@/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { useCopy } from "../../hooks/useCopy";

/**
 * La librería entera de Hugeicons (el set gratuito), para elegir un icono que aún no está en el
 * registro. Cada icono dice si ya tiene nombre en Thema; si no, da las dos líneas que lo suman al
 * registro. Son miles de iconos: llegan como archivo (`scripts/lib/iconLibrary.mjs`) al abrir esta sección,
 * nunca con un `import` del paquete entero, que los metería en el código de todas las pantallas.
 */

const LIBRARY_URL = `${import.meta.env.BASE_URL}vaho/iconos.json`;
const PAGE = 120;
const STROKE = 1.5;
const START_CONCEPT: IconName = "scissors";

type Scope = "all" | "registry" | "outside";

interface LibraryIcon {
  /** El nombre con que se importa: `Rocket01Icon`. */
  exportName: string;
  /** Lo que se busca: el nombre sin «Icon», en minúsculas. */
  search: string;
  data: IconSvgElement;
  /** Los nombres del registro que ya lo usan. */
  concepts: IconName[];
}

const SCOPES = [
  { value: "all", label: "Todos" },
  { value: "registry", label: "En el registro" },
  { value: "outside", label: "Fuera" },
] as const;

/** Qué nombre del registro usa cada icono del proveedor. La clave es el dibujo: el archivo no trae el mismo objeto. */
function conceptsByIcon(): Map<string, IconName[]> {
  const map = new Map<string, IconName[]>();
  for (const [name, data] of Object.entries(iconRegistry) as [IconName, unknown][]) {
    const drawing = JSON.stringify(data);
    map.set(drawing, [...(map.get(drawing) ?? []), name]);
  }
  return map;
}

function buildLibrary(icons: [exportName: string, data: IconSvgElement][]): LibraryIcon[] {
  const concepts = conceptsByIcon();
  return icons.map(([exportName, data]) => ({
    exportName,
    search: exportName.slice(0, -4).toLowerCase(),
    data,
    concepts: concepts.get(JSON.stringify(data)) ?? [],
  }));
}

async function fetchLibrary(signal: AbortSignal): Promise<LibraryIcon[]> {
  const response = await fetch(LIBRARY_URL, { signal });
  if (!response.ok) throw new Error(`La librería de iconos respondió ${response.status}`);
  return buildLibrary(await response.json());
}

/** De `Rocket01Icon` a `rocket`: un nombre de concepto para empezar, que luego se ajusta. */
function suggestConcept(exportName: string): string {
  const base = exportName.slice(0, -4).replace(/\d+$/, "");
  return base.charAt(0).toLowerCase() + base.slice(1);
}

function useLibrary() {
  const [icons, setIcons] = React.useState<LibraryIcon[] | null>(null);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    const controller = new AbortController();
    fetchLibrary(controller.signal)
      .then(setIcons)
      .catch(() => !controller.signal.aborted && setFailed(true));
    return () => controller.abort();
  }, []);
  return { icons, failed };
}

function Inspector({ icon }: { icon: LibraryIcon }) {
  const { copied, copy } = useCopy();
  const inRegistry = icon.concepts.length > 0;
  const concept = icon.concepts[0] ?? suggestConcept(icon.exportName);
  const snippet = inRegistry
    ? `<ThemaIcon name="${concept}" />`
    : `// src/icons/iconRegistry.ts\nimport { ${icon.exportName} } from "@hugeicons/core-free-icons";\n  ${concept}: ${icon.exportName},\n// …y "${concept}" en IconName (iconTypes.ts).`;
  return (
    <GlowCard className="flex flex-col gap-5 p-5 xl:sticky xl:top-6">
      <div className="flex min-w-0 items-center gap-4">
        <span key={icon.exportName} className="dos-rise flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card">
          <HugeiconsIcon icon={icon.data} size={40} strokeWidth={STROKE} />
        </span>
        <div className="min-w-0">
          <p className="truncate font-mono text-base font-semibold text-text-primary">{icon.exportName}</p>
          {inRegistry ? (
            <Badge variant="positive" className="mt-1">En el registro · {icon.concepts.join(", ")}</Badge>
          ) : (
            <Badge variant="secondary" className="mt-1">Fuera del registro</Badge>
          )}
        </div>
      </div>
      <p className="text-sm text-text-secondary">
        {inRegistry
          ? "Ya tiene nombre en Vaho: úsalo con ThemaIcon, nunca importándolo de la librería."
          : "Para usarlo en una pantalla, súmalo antes al registro con un nombre de concepto (qué es, no cómo se ve)."}
      </p>
      <pre className="overflow-x-auto rounded-xl bg-surface-subtle px-3 py-2 font-mono text-xs leading-relaxed text-text-primary">{snippet}</pre>
      <Button variant="outline" size="sm" onClick={() => void copy(snippet)}>
        <ThemaIcon name={copied ? "check" : "copy"} />
        {copied ? "Copiado" : inRegistry ? "Copiar uso" : "Copiar para el registro"}
      </Button>
    </GlowCard>
  );
}

function LibrarySkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]" aria-busy="true" aria-label="Cargando la librería">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 max-w-md rounded-lg" />
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {Array.from({ length: 18 }, (_, index) => <Skeleton key={index} className="h-[72px] rounded-2xl" />)}
        </div>
      </div>
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}

export function IconLibrary() {
  const { icons, failed } = useLibrary();
  const [query, setQuery] = React.useState("");
  const [scope, setScope] = React.useState<Scope>("all");
  const [shown, setShown] = React.useState(PAGE);
  const [selected, setSelected] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    if (!icons) return [];
    const needle = query.trim().toLowerCase().replace(/\s+/g, "");
    return icons.filter((icon) => {
      if (scope === "registry" && icon.concepts.length === 0) return false;
      if (scope === "outside" && icon.concepts.length > 0) return false;
      return !needle || icon.search.includes(needle) || icon.concepts.some((concept) => concept.toLowerCase().includes(needle));
    });
  }, [icons, query, scope]);

  if (failed) return <p className="rounded-2xl bg-surface-subtle p-6 text-sm text-text-secondary">No se pudo cargar la librería. Recarga la página para intentarlo otra vez.</p>;
  if (!icons) return <LibrarySkeleton />;

  // Sin elegir, arranca en las tijeras de la barbería si están en la vista; si no, en el primero.
  const current =
    filtered.find((icon) => icon.exportName === selected) ??
    (selected ? undefined : filtered.find((icon) => icon.concepts.includes(START_CONCEPT))) ??
    filtered[0] ??
    icons[0];
  const inRegistry = icons.filter((icon) => icon.concepts.length > 0).length;
  const resetPage = () => setShown(PAGE);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      {current && <Inspector icon={current} />}
      <div className="flex min-w-0 flex-col gap-4 xl:order-first">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-0 flex-1 basis-60">
            <ThemaIcon name="search" size="sm" tone="muted" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                resetPage();
              }}
              placeholder="Buscar en inglés: scissors, wallet, chair…"
              aria-label="Buscar en la librería"
              className="pl-9"
            />
          </div>
          <SegmentedControl
            ariaLabel="Qué iconos ver"
            value={scope}
            onChange={(value) => {
              setScope(value as Scope);
              resetPage();
            }}
            options={SCOPES.map((item) => ({ value: item.value, label: item.label }))}
          />
        </div>
        <p className="text-xs text-text-muted" aria-live="polite">
          {filtered.length.toLocaleString("es-CO")} de {icons.length.toLocaleString("es-CO")} iconos · {inRegistry} ya tienen nombre en el registro
        </p>
        {filtered.length === 0 ? (
          <p className="rounded-2xl bg-surface-subtle p-6 text-sm text-text-secondary">Ningún icono coincide con «{query}». Los nombres de Hugeicons están en inglés: prueba «cut», «money» o «user».</p>
        ) : (
          <>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
              {filtered.slice(0, shown).map((icon) => {
                const active = icon.exportName === current?.exportName;
                return (
                  <li key={icon.exportName}>
                    <button
                      type="button"
                      onClick={() => setSelected(icon.exportName)}
                      aria-pressed={active}
                      title={icon.exportName}
                      className={cn(
                        "group relative flex w-full flex-col items-center gap-2 rounded-2xl border p-3 transition-[transform,border-color,background-color] duration-fast ease-out-expo hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0",
                        active ? "border-primary bg-primary/10" : "border-border/60 bg-card hover:border-primary/40"
                      )}
                    >
                      {icon.concepts.length > 0 && <span aria-label="En el registro" className="absolute right-2 top-2 size-1.5 rounded-full bg-success" />}
                      <HugeiconsIcon icon={icon.data} size={24} strokeWidth={STROKE} className={cn("text-text-primary group-hover:text-primary", active && "text-primary")} />
                      <span className="w-full truncate text-center font-mono text-[10.5px] text-text-secondary">{icon.exportName.slice(0, -4)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {shown < filtered.length && (
              <Button variant="outline" className="self-center" onClick={() => setShown((value) => value + PAGE)}>
                Ver {Math.min(PAGE, filtered.length - shown)} más
                <span className="text-text-muted">· quedan {(filtered.length - shown).toLocaleString("es-CO")}</span>
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
