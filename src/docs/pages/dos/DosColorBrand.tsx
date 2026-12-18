import * as React from "react";
import { ThemaIcon } from "@/icons";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { mixStops, toHex, useCopy, useTokens } from "./colorTokens";

/**
 * Marca: el primario y lo que lo acompaña, como franjas. La elegida se abre y deja ver su valor;
 * debajo, para qué es y cómo copiarla. Luego el gradiente, que se recorre para leer cualquier punto,
 * y los temas para ver cómo cambia todo.
 */

export interface Swatch {
  id: string;
  name: string;
  /** La variable que se lee para el hex. */
  token: string;
  /** Lo que se copia junto al hex: una clase o la variable. */
  cls: string;
  /** El fondo y la tinta de la franja. Sin él, la franja se pinta con `token` y la tinta sale de su luz. */
  tone?: string;
  use: string;
}

const SWATCHES: readonly Swatch[] = [
  { id: "primary", name: "Primario", token: "--color-brand", cls: "bg-primary", tone: "bg-primary text-primary-foreground", use: "Botón principal, enlaces, lo elegido y lo activo." },
  { id: "hover", name: "Encima", token: "--color-brand-hover", cls: "bg-brand-hover", tone: "bg-brand-hover text-primary-foreground", use: "El primario cuando el puntero pasa por encima." },
  { id: "pressed", name: "Presionado", token: "--color-brand-pressed", cls: "bg-brand-pressed", tone: "bg-brand-pressed text-primary-foreground", use: "El primario mientras se pulsa." },
  { id: "foreground", name: "Texto sobre primario", token: "--primary-foreground", cls: "text-primary-foreground", tone: "bg-primary-foreground text-primary", use: "Texto e iconos encima del primario." },
  { id: "ring", name: "Anillo de foco", token: "--ring", cls: "ring-ring", tone: "bg-ring text-primary-foreground", use: "El contorno de lo que tiene el foco del teclado." },
];

const STOPS = ["--color-brand-gradient-from", "--color-brand-gradient-via", "--color-brand-gradient-to"] as const;
const STOP_NAMES = ["Desde", "Medio", "Hasta"] as const;

/** Tinta legible sobre un color que no trae la suya: oscura sobre lo claro, clara sobre lo hondo. */
function inkFor(hex: string): string {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!match) return "text-text-inverse";
  const n = parseInt(match[1], 16);
  const luminance = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return luminance > 0.62 ? "text-black/80" : "text-text-inverse";
}

/** `--primary-foreground` y `--ring` son tripletas HSL de shadcn: se leen envueltas en `hsl()`. */
const isTriplet = (value: string | undefined) => !!value && /^\d/.test(value);
const readHex = (value: string | undefined) => toHex(isTriplet(value) ? `hsl(${value})` : value);

function CopyChip({ label, copied, onCopy }: { label: string; copied: boolean; onCopy: () => void }) {
  return (
    <button
      type="button"
      onClick={onCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-card/70 px-2.5 py-1.5 font-mono text-xs text-text-primary transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ThemaIcon name={copied ? "check" : "copy"} className="size-3.5" />
      {copied ? "Copiado" : label}
    </button>
  );
}

interface ColorStripsProps {
  swatches: readonly Swatch[];
  label: string;
  /** Los valores de cada token, si no son los del tema de quien mira (un tema que solo se enseña). */
  values?: Readonly<Record<string, string | undefined>>;
}

/** Franjas de color: la elegida se abre con su valor y, debajo, para qué es y cómo copiarla. */
export function ColorStrips({ swatches, label, values: given }: ColorStripsProps) {
  const live = useTokens(swatches.map((item) => item.token));
  const values = given ?? live;
  const { preset } = useTheme();
  const [copied, copy] = useCopy();
  const [selected, setSelected] = React.useState(swatches[0].id);
  const current = swatches.find((item) => item.id === selected) ?? swatches[0];
  const hex = readHex(values[current.token]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const index = swatches.indexOf(current);
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    setSelected(swatches[(index + step + swatches.length) % swatches.length].id);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Se vuelven a desplegar cada vez que cambia el tema. */}
      <div key={preset.id} role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className="flex h-[440px] flex-col gap-2 sm:h-[280px] sm:flex-row">
        {swatches.map((item, index) => {
          const open = item.id === selected;
          const itemHex = readHex(values[item.token]);
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={open}
              tabIndex={open ? 0 : -1}
              onClick={() => setSelected(item.id)}
              className={cn(
                "dos-spill relative flex min-h-0 min-w-0 basis-0 flex-col justify-end overflow-hidden rounded-3xl border border-border/40 p-5 text-left transition-[flex-grow] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
                item.tone ?? inkFor(itemHex),
                open ? (swatches.length > 6 ? "grow-[4.5]" : "grow-[3.2]") : "grow hover:grow-[1.25]"
              )}
              style={{ "--i": index, ...(item.tone ? {} : { backgroundColor: given ? itemHex : `var(${item.token})` }) } as React.CSSProperties}
            >
              <span className={cn("absolute left-5 top-5 text-3xl font-semibold tabular-nums tracking-tight transition-[opacity,transform] duration-500 sm:text-4xl", open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0")}>
                {itemHex}
              </span>
              <span className="truncate text-sm font-semibold">{item.name}</span>
            </button>
          );
        })}
      </div>
      <div key={current.id} className="dos-rise flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">{current.name}</p>
          <p className="text-sm text-text-secondary">{current.use}</p>
        </div>
        <div className="flex gap-2">
          <CopyChip label={current.cls} copied={copied === current.cls} onCopy={() => copy(current.cls)} />
          <CopyChip label={hex} copied={copied === hex} onCopy={() => copy(hex)} />
        </div>
      </div>
    </div>
  );
}

interface GradientScrubberProps {
  /** Cómo se llama cada parada, de `from` a `to`. */
  names?: readonly [string, string, string];
}

export function GradientScrubber({ names = STOP_NAMES }: GradientScrubberProps) {
  const values = useTokens(STOPS);
  const { preset } = useTheme();
  const [copied, copy] = useCopy();
  const [at, setAt] = React.useState<number | null>(null);
  const stops = STOPS.map((name) => values[name]);
  const position = at ?? 0.5;
  const hex = mixStops(stops, position);

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setAt(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
  };

  return (
    <GlowCard>
      <div
        key={preset.id}
        role="slider"
        tabIndex={0}
        aria-label="Recorrer el gradiente de marca"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position * 100)}
        aria-valuetext={hex}
        onPointerMove={onMove}
        onPointerLeave={() => setAt(null)}
        onClick={() => copy(hex)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") setAt(Math.min(1, position + 0.05));
          if (event.key === "ArrowLeft") setAt(Math.max(0, position - 0.05));
          if (event.key === "Enter") copy(hex);
        }}
        className="dos-spill relative h-28 cursor-crosshair touch-none bg-brand-gradient focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span
          aria-hidden
          className={cn("pointer-events-none absolute inset-y-3 w-px bg-primary-foreground/80 transition-[left,opacity] duration-150", at === null && "opacity-0")}
          style={{ left: `${position * 100}%` }}
        />
        <span
          className={cn(
            "pointer-events-none absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-border/60 bg-card px-3 py-1.5 font-mono text-xs font-semibold text-text-primary shadow-card transition-[left] duration-150",
            at === null && "left-1/2"
          )}
          style={at === null ? undefined : { left: `${Math.min(88, Math.max(12, position * 100))}%` }}
        >
          <span className="size-3.5 rounded-full border border-border" style={{ backgroundColor: hex }} />
          {copied === hex ? "Copiado" : at === null ? "Recórrelo" : hex}
        </span>
      </div>
      <div className="grid grid-cols-3 divide-x divide-border/60">
        {STOPS.map((name, index) => {
          const stop = toHex(values[name]);
          return (
            <button key={name} type="button" onClick={() => copy(stop)} className="flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted">
              <span className="size-6 shrink-0 rounded-full border border-border/60" style={{ background: `var(${name})` }} />
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-text-primary">{names[index]}</span>
                <span className="block truncate font-mono text-[11px] text-text-muted">{copied === stop ? "Copiado" : stop}</span>
              </span>
            </button>
          );
        })}
      </div>
    </GlowCard>
  );
}

function ThemePicker() {
  const { preset, setPreset } = useTheme();
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/60 bg-card/70 p-3">
      <span className="px-2 text-sm text-text-secondary">Prueba otro tema:</span>
      {THEME_PRESETS.map((item) => (
        <button
          key={item.id}
          type="button"
          title={item.name}
          aria-label={`Aplicar ${item.name}`}
          aria-pressed={item.id === preset.id}
          onClick={() => setPreset(item.id)}
          className={cn("rounded-full p-0.5 ring-2 transition-transform hover:scale-110", item.id === preset.id ? "ring-primary" : "ring-transparent")}
        >
          <ThemeSwatch preset={item} className="size-7" />
        </button>
      ))}
    </div>
  );
}

export function BrandLab() {
  return (
    <div className="flex flex-col gap-4">
      <ColorStrips swatches={SWATCHES} label="Colores de marca" />
      <GradientScrubber />
      <ThemePicker />
    </div>
  );
}
