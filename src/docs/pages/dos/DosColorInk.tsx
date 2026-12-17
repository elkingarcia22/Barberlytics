import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { ContrastScale, LevelChip, MeasuredPair, RatioNumber } from "./contrastKit";
import { measure, type Measure, useRemeasure } from "./contrastMeasure";
import { TEXTS, SURFACES, toHex, useTokens } from "./colorTokens";

/**
 * Texto y Estado de la ficha Color: las tintas medidas en vivo sobre la superficie que elijas (como
 * el contraste de Botón) y los cuatro colores que avisan, puestos a trabajar en una agenda.
 */

type TextId = (typeof TEXTS)[number]["cls"];

/* ── Texto ─────────────────────────────────────────────────────────────────────────────── */

export function TextLab() {
  const [surface, setSurface] = React.useState(1);
  const [selected, setSelected] = React.useState<TextId>(TEXTS[0].cls);
  const samples = React.useRef<Partial<Record<TextId, HTMLElement | null>>>({});
  const [measures, setMeasures] = React.useState<Partial<Record<TextId, Measure>>>({});

  useRemeasure(() => {
    const next: Partial<Record<TextId, Measure>> = {};
    for (const item of TEXTS) {
      const node = samples.current[item.cls];
      if (node) next[item.cls] = measure(node);
    }
    setMeasures(next);
  }, String(surface));

  const bg = SURFACES[surface];
  const current = TEXTS.find((item) => item.cls === selected) ?? TEXTS[0];
  const result = measures[selected];
  const passing = TEXTS.filter((item) => (measures[item.cls]?.ratio ?? 0) >= 4.5).length;

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5 border-b border-border/60 p-6 lg:border-b-0 lg:border-r">
        {/* La frase en la tinta elegida, sobre la superficie elegida: es lo que se mide. */}
        <div className={cn("relative overflow-hidden rounded-2xl border border-border/60 p-5 transition-colors duration-500", bg.cls)}>
          <p key={selected} className={cn("dos-rise font-heading text-3xl font-bold leading-tight tracking-tight", current.cls)}>
            {current.sample}
          </p>
          <p className="mt-2 font-mono text-[11px] text-text-muted">
            {current.cls} sobre {bg.cls}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-text-primary">
            {current.name} <span className="font-normal text-text-muted">· {current.use}</span>
          </p>
          <LevelChip ratio={result?.ratio ?? 0} />
        </div>
        <RatioNumber ratio={result?.ratio ?? 0} />
        <ContrastScale ratio={result?.ratio ?? 0} />
        <MeasuredPair measure={result} />
      </div>

      <div className="flex flex-col gap-3 p-3">
        <div role="radiogroup" aria-label="Superficie" className="flex flex-wrap gap-1.5 px-3 pt-3">
          {SURFACES.map((item, index) => (
            <button
              key={item.cls}
              type="button"
              role="radio"
              aria-checked={index === surface}
              onClick={() => setSurface(index)}
              className={cn(
                "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                index === surface ? "border-primary/60 bg-primary/10 text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
              )}
            >
              <span className={cn("size-3 rounded-full border border-border", item.cls)} />
              {item.name}
            </button>
          ))}
        </div>
        <p className="px-3 text-xs font-medium text-text-muted">
          {passing} de {TEXTS.length} tintas pasan AA sobre {bg.name.toLowerCase()}
        </p>
        <div className="flex flex-col gap-1">
          {TEXTS.map((item) => {
            const value = measures[item.cls]?.ratio ?? 0;
            const active = item.cls === selected;
            return (
              <button
                key={item.cls}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(item.cls)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(item.cls)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active ? "bg-card shadow-card" : "hover:bg-muted"
                )}
              >
                {/* La muestra que se mide: «Aa» en la tinta, sobre la superficie elegida. */}
                <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-xl border border-border/60 transition-colors duration-500", bg.cls)}>
                  <span
                    ref={(node) => {
                      samples.current[item.cls] = node;
                    }}
                    className={cn("font-heading text-lg font-bold", item.cls)}
                  >
                    Aa
                  </span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-text-primary">{item.name}</span>
                  <span className="truncate font-mono text-[11px] text-text-muted">{item.cls}</span>
                </span>
                <span className="text-xs tabular-nums text-text-secondary">{value ? `${value.toFixed(1)} : 1` : "…"}</span>
                <LevelChip ratio={value} />
              </button>
            );
          })}
        </div>
        <p className="mt-auto px-3 pb-2 text-xs text-text-muted">Medido en vivo, con el tema y el vidrio de esta página. «Muted» solo para lo que se puede saltar.</p>
      </div>
    </GlowCard>
  );
}

/* ── Estado ────────────────────────────────────────────────────────────────────────────── */

interface StatusItem {
  key: string;
  name: string;
  token: string;
  icon: IconName;
  text: string;
  toast: string;
  tint: string;
  fg: string;
  dot: string;
  ring: string;
}

const STATUS: readonly StatusItem[] = [
  { key: "success", name: "Positivo", token: "--color-positive", icon: "success", text: "Confirmada", toast: "Juan confirmó por SMS", tint: "bg-success/10", fg: "text-success", dot: "bg-success", ring: "ring-success/40" },
  { key: "destructive", name: "Negativo", token: "--color-negative", icon: "error", text: "No asistió", toast: "Se liberó la silla 2", tint: "bg-destructive/10", fg: "text-destructive-text", dot: "bg-destructive", ring: "ring-destructive/40" },
  { key: "warning", name: "Atención", token: "--color-warning", icon: "warning", text: "Llega tarde", toast: "Avisó: llega en 10 min", tint: "bg-warning/10", fg: "text-warning", dot: "bg-warning", ring: "ring-warning/40" },
  { key: "info", name: "Información", token: "--color-info", icon: "info", text: "Primera visita", toast: "Ficha nueva creada", tint: "bg-info/10", fg: "text-info", dot: "bg-info", ring: "ring-info/40" },
];

const STATUS_MS = 2800;

/** Dos citas vecinas que no cambian: la del medio es la que va pasando por los estados. */
const NEIGHBOURS = [
  { time: "10:00", who: "Santiago Pérez", what: "Corte clásico · con Mateo" },
  { time: "11:15", who: "Andrés Molina", what: "Barba · con Mateo" },
] as const;

function StatusRow({ time, who, what, status }: { time: string; who: string; what: string; status?: StatusItem }) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl border border-border/60 bg-surface p-3.5 shadow-card transition-all duration-500 ease-out-expo",
        status ? cn("scale-[1.02] ring-2", status.ring) : "opacity-60"
      )}
    >
      <span className={cn("h-10 w-1 rounded-full transition-colors duration-500", status ? status.dot : "bg-border")} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-text-primary">
          {time} · {who}
        </p>
        <p className="truncate text-xs text-text-muted">{what}</p>
      </div>
      {status && (
        <span key={status.key} className={cn("dos-pop inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", status.tint, status.fg)}>
          <ThemaIcon name={status.icon} className="size-3.5" />
          {status.text}
        </span>
      )}
    </div>
  );
}

export function StatusLab() {
  const values = useTokens(STATUS.map((item) => item.token));
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const badgeRef = React.useRef<HTMLSpanElement>(null);
  const [ratio, setRatio] = React.useState(0);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  React.useEffect(() => {
    if (paused || reduced) return;
    const timer = window.setTimeout(() => setActive((value) => (value + 1) % STATUS.length), STATUS_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused, reduced]);

  const current = STATUS[active];
  useRemeasure(() => badgeRef.current && setRatio(measure(badgeRef.current).ratio), current.key);

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className="grid grid-cols-2 gap-3 p-4">
        {STATUS.map((item, index) => {
          const on = index === active;
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(index)}
              className={cn(
                "relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl border p-4 text-left transition-all duration-500 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                on ? cn("border-transparent shadow-card", item.tint) : "border-border/60 bg-card/60 hover:-translate-y-0.5"
              )}
            >
              <span className={cn("flex size-10 items-center justify-center rounded-2xl transition-transform duration-500", item.tint, item.fg, on && "scale-110")}>
                <ThemaIcon name={item.icon} className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-text-primary">{item.name}</span>
                <span className="block font-mono text-[11px] text-text-muted">{toHex(values[item.token])}</span>
              </span>
              {/* El tiempo que le queda a este estado antes de pasar al siguiente. */}
              {on && !reduced && (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-border/40">
                  <span key={`${item.key}-${paused}`} className={cn("dos-timer block h-full", item.dot)} style={{ animationDuration: `${STATUS_MS}ms`, animationPlayState: paused ? "paused" : "running" }} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="relative flex flex-col justify-center gap-3 overflow-hidden border-t border-border/60 bg-muted/50 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-6 [background-size:18px_18px] lg:border-l lg:border-t-0">
        <StatusRow {...NEIGHBOURS[0]} />
        <StatusRow time="10:30" who="Juan Pablo Ríos" what="Corte + barba · con Mateo" status={current} />
        <StatusRow {...NEIGHBOURS[1]} />
        <div key={current.key} className={cn("dos-rise flex items-center gap-2 rounded-2xl px-4 py-3 text-sm", current.tint, current.fg)}>
          <ThemaIcon name={current.icon} className="size-4" />
          <span ref={badgeRef} className="font-medium">
            {current.toast}
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-text-secondary">
            {ratio ? `${ratio.toFixed(1)} : 1` : "…"}
            <LevelChip ratio={ratio} />
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {[current.fg, current.tint, current.dot].map((cls) => (
            <code key={cls} className="rounded-md bg-card/80 px-2 py-0.5 font-mono text-[11px] text-text-secondary">
              {cls}
            </code>
          ))}
        </div>
      </div>
    </GlowCard>
  );
}
