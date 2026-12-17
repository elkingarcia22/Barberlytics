import * as React from "react";
import { GlassIcon, ThemaIcon, type GlassTone, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { useCopy } from "../../hooks/useCopy";
import { IconExplorer } from "./IconGallery";
import { GLASS_TONES, ICON_NAMES, matchIcon } from "./iconData";

/**
 * La librería en las fichas de ThemaIcon y GlassIcon: el registro entero para elegir y copiar.
 * ThemaIcon suma además el set completo de Hugeicons (IconLibrary), que se carga aparte.
 */

/** El registro de ThemaIcon con su inspector: lo que ya tiene nombre en Thema. */
export function ThemaIconRegistry() {
  const [selected, setSelected] = React.useState<IconName>("scissors");
  return <IconExplorer selected={selected} onSelect={setSelected} />;
}

/** Cada nombre del registro pintado en cristal, con el tono que se elija. */
export function GlassIconLibrary() {
  const [tone, setTone] = React.useState<GlassTone>("brand");
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<IconName>("appointment");
  const { copied, copy } = useCopy();
  const normalized = query.trim().toLowerCase();
  const filtered = ICON_NAMES.filter((name) => matchIcon(name, normalized));
  const snippet = `<GlassIcon name="${selected}" tone="${tone}" />`;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-start">
      <GlowCard className="flex flex-col gap-5 p-5 xl:sticky xl:top-6">
        <div className="flex items-center gap-4">
          <GlassIcon key={`${selected}-${tone}`} name={selected} tone={tone} size={96} className="dos-rise shrink-0" />
          <div className="min-w-0">
            <p className="truncate font-mono text-lg font-semibold text-text-primary">{selected}</p>
            <p className="text-xs text-text-muted">Tono {tone} · siempre con texto al lado</p>
          </div>
        </div>
        <div role="radiogroup" aria-label="Tono" className="flex flex-wrap gap-2">
          {GLASS_TONES.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === tone}
              aria-label={option}
              title={option}
              onClick={() => setTone(option)}
              className={cn(
                "rounded-xl p-0.5 transition-transform duration-fast hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:scale-100",
                option === tone ? "ring-2 ring-primary" : "ring-1 ring-border/60"
              )}
            >
              <GlassIcon name={selected} tone={option} size={48} />
            </button>
          ))}
        </div>
        <code className="truncate rounded-xl bg-surface-subtle px-3 py-2 font-mono text-xs text-text-primary">{snippet}</code>
        <Button variant="outline" size="sm" onClick={() => void copy(snippet)}>
          <ThemaIcon name={copied ? "check" : "copy"} />
          {copied ? "Copiado" : "Copiar uso"}
        </Button>
      </GlowCard>
      <div className="flex min-w-0 flex-col gap-4 xl:order-first">
        <div className="relative max-w-md">
          <ThemaIcon name="search" size="sm" tone="muted" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
          <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar: cita, cobro, bigote…" aria-label="Buscar iconos de cristal" className="pl-9" />
        </div>
        <p className="text-xs text-text-muted" aria-live="polite">
          {filtered.length === ICON_NAMES.length ? `${ICON_NAMES.length} iconos del registro, todos en cristal` : `${filtered.length} de ${ICON_NAMES.length}`}
        </p>
        {filtered.length === 0 ? (
          <p className="rounded-2xl bg-surface-subtle p-6 text-sm text-text-secondary">Ningún icono coincide con «{query}». GlassIcon usa los nombres del registro; si falta uno, se suma al registro.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            {filtered.map((name) => {
              const active = name === selected;
              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => setSelected(name)}
                    aria-pressed={active}
                    className={cn(
                      "flex w-full flex-col items-center gap-2 rounded-2xl border p-3 transition-[transform,border-color,background-color] duration-fast ease-out-expo hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0",
                      active ? "border-primary bg-primary/10" : "border-border/60 bg-card hover:border-primary/40"
                    )}
                  >
                    <GlassIcon name={name} tone={tone} size={48} />
                    <span className="w-full truncate text-center font-mono text-[10.5px] text-text-secondary">{name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
