import * as React from "react";
import { ThemaIcon, type IconName, type IconSize } from "@/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { useCopy } from "../../hooks/useCopy";
import { ICON_NAMES, SIZES, TONES, matchIcon } from "./iconData";

/**
 * El registro de iconos para tocarlo: buscar (en inglés o en español), elegir uno y ver cómo se
 * usa. El icono elegido es el mismo en Tamaños y Tonos: lo lleva la página.
 */

export interface IconPickProps {
  selected: IconName;
  onSelect: (name: IconName) => void;
}

function Inspector({ name }: { name: IconName }) {
  const snippet = `<ThemaIcon name="${name}" />`;
  const { copied, copy } = useCopy();
  return (
    <GlowCard className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between xl:sticky xl:top-6 xl:flex-col xl:items-stretch">
      <div className="flex min-w-0 items-center gap-4">
        <span key={name} className="dos-rise flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-card">
          <ThemaIcon name={name} size="xl" tone="inverse" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-mono text-lg font-semibold text-text-primary">{name}</p>
          <p className="text-xs text-text-muted">Hugeicons · trazo 1.5</p>
        </div>
      </div>
      <div className="flex items-end justify-between gap-2 sm:hidden md:flex">
        {SIZES.map((size) => (
          <span key={size.id} className="flex flex-col items-center gap-1.5 text-text-primary">
            <ThemaIcon name={name} size={size.id} />
            <span className="font-mono text-[10px] text-text-muted">{size.px}</span>
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-2 sm:w-52 xl:w-auto">
        <code className="truncate rounded-xl bg-surface-subtle px-3 py-2 font-mono text-xs text-text-primary">{snippet}</code>
        <Button variant="outline" size="sm" onClick={() => void copy(snippet)}>
          <ThemaIcon name={copied ? "check" : "copy"} />
          {copied ? "Copiado" : "Copiar uso"}
        </Button>
      </div>
    </GlowCard>
  );
}

export function IconExplorer({ selected, onSelect }: IconPickProps) {
  const [query, setQuery] = React.useState("");
  const normalized = query.trim().toLowerCase();
  const filtered = ICON_NAMES.filter((name) => matchIcon(name, normalized));
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px] xl:items-start">
      <Inspector name={selected} />
      <div className="flex min-w-0 flex-col gap-4 xl:order-first">
        <div className="relative max-w-md">
          <ThemaIcon name="search" size="sm" tone="muted" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar: cita, cobro, bigote…"
            aria-label="Buscar iconos"
            className="pl-9"
          />
        </div>
        <p className="text-xs text-text-muted" aria-live="polite">
          {filtered.length === ICON_NAMES.length ? `${ICON_NAMES.length} iconos en el registro` : `${filtered.length} de ${ICON_NAMES.length}`}
        </p>
        {filtered.length === 0 ? (
          <p className="rounded-2xl bg-surface-subtle p-6 text-sm text-text-secondary">Ningún icono coincide con «{query}». Si hace falta uno nuevo, se añade al registro, no a la pantalla.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
            {filtered.map((name) => {
              const active = name === selected;
              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => onSelect(name)}
                    aria-pressed={active}
                    className={cn(
                      "group flex w-full flex-col items-center gap-2 rounded-2xl border p-3 transition-[transform,border-color,background-color] duration-fast ease-out-expo hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0",
                      active ? "border-primary bg-primary/10" : "border-border/60 bg-card hover:border-primary/40"
                    )}
                  >
                    <ThemaIcon name={name} tone={active ? "primary" : "default"} className="group-hover:text-primary" />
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

/** Cada talla con el lugar donde se usa, puesto en su contexto real. */
function SizeContext({ size, name }: { size: IconSize; name: IconName }) {
  if (size === "xs") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-card px-3 py-1 text-xs font-medium text-text-primary">
        <ThemaIcon name={name} size="xs" /> Corte clásico
      </span>
    );
  }
  if (size === "sm") {
    return (
      <Button tabIndex={-1}>
        <ThemaIcon name={name} size="sm" tone="inverse" /> Agendar cita
      </Button>
    );
  }
  if (size === "md") {
    return (
      <span className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3">
        <ThemaIcon name={name} tone="primary" />
        <span className="text-sm font-semibold text-text-primary">Citas de hoy · 18</span>
      </span>
    );
  }
  return (
    <span className="flex flex-col items-center gap-2 text-center">
      <ThemaIcon name={name} size={size} tone="muted" />
      <span className="text-sm font-semibold text-text-primary">Mateo Ruiz no tiene citas mañana</span>
      <span className="text-xs text-text-muted">Comparte su enlace de reserva por SMS.</span>
    </span>
  );
}

export function SizeRuler({ name }: { name: IconName }) {
  const [picked, setPicked] = React.useState<IconSize>("sm");
  const info = SIZES.find((size) => size.id === picked) ?? SIZES[0];
  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Talla del icono" className="grid grid-cols-5 gap-2">
        {SIZES.map((size) => {
          const active = size.id === picked;
          return (
            <button
              key={size.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPicked(size.id)}
              className={cn(
                "flex flex-col items-center justify-end gap-3 rounded-2xl border px-1 pb-3 pt-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-primary bg-primary/10 text-primary" : "border-border/60 bg-card text-text-primary hover:border-primary/40"
              )}
            >
              {/* La caja punteada marca el cuadrado exacto que ocupa la talla. */}
              <span className="flex items-center justify-center outline-dashed outline-1 outline-border" style={{ width: size.px, height: size.px }}>
                <ThemaIcon name={name} size={size.id} tone={active ? "primary" : "default"} />
              </span>
              <span className="text-center">
                <span className="block font-mono text-xs font-semibold">{size.id}</span>
                <span className="block font-mono text-[10.5px] text-text-muted">{size.px}px</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex min-h-[150px] flex-col items-center justify-center gap-3 rounded-3xl bg-surface-subtle p-6">
        <SizeContext size={picked} name={name} />
        <p className="text-xs text-text-muted">
          <span className="font-mono text-text-secondary">size="{info.id}"</span> · {info.where}
        </p>
      </div>
      <p className="text-sm text-text-secondary">
        Dentro de botones, campos y menús el icono hereda la talla: no lleve <code className="font-mono">size</code>. Si hay que fijarlo, <code className="font-mono">xs</code> o <code className="font-mono">sm</code>.
      </p>
    </div>
  );
}

export function ToneBoard({ name }: { name: IconName }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {TONES.map((tone) => {
        const inverse = tone.id === "inverse";
        return (
          <li key={tone.id} className={cn("flex flex-col gap-3 rounded-2xl border p-4", inverse ? "border-transparent bg-primary" : "border-border/60 bg-card")}>
            <span className="flex items-center gap-2">
              <ThemaIcon name={tone.id === "default" ? name : tone.icon} size="lg" tone={tone.id} />
            </span>
            <span className={cn("text-sm font-semibold", inverse ? "text-primary-foreground" : "text-text-primary")}>{tone.example}</span>
            <span className={cn("font-mono text-[11px]", inverse ? "text-primary-foreground/80" : "text-text-muted")}>
              tone="{tone.id}" · {tone.token}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
