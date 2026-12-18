import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useCopy } from "../../hooks/useCopy";
import { CatalogDemo, type DemoKind } from "./CatalogDemos";
import { CATALOG, type CatalogItem } from "./motionData";

/** Qué muestra en miniatura cada animación del catálogo. */
const DEMO: Record<string, DemoKind> = {
  "overlay-in / overlay-out": "fade",
  "drawer-in-{side} / drawer-out-{side}": "slide",
  "dialog-in / dialog-out": "pop",
  "shell-reveal-in / shell-reveal-out": "reveal",
  "accordion-down / accordion-up": "accordion",
  "highlight-row": "highlight",
  "border-beam": "beam",
  "bg-pan": "pan",
  ".cascade-enter": "cascade",
  ".cascade-enter-drawer": "cascade",
  "tbody > tr": "rows",
  ".popup-cascade": "menu",
  ".magic-card-sweep + .magic-card-lift": "lift",
  ".tone-hover": "lift",
  ".shimmer-mirror": "shimmer",
  ".reveal / .enter": "rise",
  ".foil": "foil",
  ".pole / .pole-ring": "pole",
  ".cut": "cut",
  ".marquee": "marquee",
  ".tilt": "tilt",
  ".grain / .vignette / .halo": "glow",
  ".brand-ring / .panel-sheen / .barber-stripes": "beam",
};

const SOURCE_OPTIONS = CATALOG.map((source) => ({ value: source.id, label: source.label }));

function Tile({ item, index }: { item: CatalogItem; index: number }) {
  const { copied, copy } = useCopy();
  return (
    <li className="dos-rise" style={{ "--i": index } as React.CSSProperties}>
      <button
        type="button"
        onClick={() => void copy(item.name)}
        className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-surface text-left transition-colors duration-fast hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="relative flex h-28 items-center justify-center overflow-hidden border-b border-border/60 bg-background">
          <CatalogDemo kind={DEMO[item.name] ?? "fade"} />
        </span>
        <span className="flex flex-1 flex-col gap-1 p-4">
          <span className="flex items-start justify-between gap-2">
            <code className="min-w-0 break-words font-mono text-xs font-semibold text-primary">{item.name}</code>
            <ThemaIcon name={copied ? "check" : "copy"} size="sm" tone={copied ? "positive" : "muted"} className="shrink-0 opacity-60 group-hover:opacity-100" />
          </span>
          <span className="text-[13px] leading-snug text-text-secondary">{item.use}</span>
        </span>
      </button>
    </li>
  );
}

/** Todo lo que el sistema deja a mano, por archivo, cada una con su muestra en bucle. Tocar copia el nombre. */
export function MotionCatalog() {
  const [sourceId, setSourceId] = React.useState(CATALOG[0].id);
  const source = CATALOG.find((item) => item.id === sourceId) ?? CATALOG[0];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl ariaLabel="Origen de la animación" options={SOURCE_OPTIONS} value={source.id} onChange={setSourceId} />
        <code className="font-mono text-xs text-text-muted">{source.file}</code>
      </div>
      <ul key={source.id} className={cn("grid gap-3 sm:grid-cols-2 xl:grid-cols-3")}>
        {source.items.map((item, index) => (
          <Tile key={item.name} item={item} index={index} />
        ))}
      </ul>
      {source.id === "atmosphere" && (
        <a href="#/group/atmosphere" className="self-start text-sm font-medium text-primary underline-offset-4 hover:underline">
          Ver la familia Atmósfera y marca
        </a>
      )}
    </div>
  );
}
