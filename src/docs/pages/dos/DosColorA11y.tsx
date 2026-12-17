import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { LevelChip } from "./contrastKit";
import { SCALE_MAX, TONE_CLASSES, levelOf, measure, ratioAtAlpha, useRemeasure, type Measure } from "./contrastMeasure";

/**
 * Contraste como estructura: una cita del calendario se separa en dos capas, el fondo abajo y la
 * tinta arriba, unidas por un hilo por cada texto con su medida en vivo. La tinta «respira» sola
 * (pierde y recupera opacidad) para que se vea en qué momento cada texto deja de pasar; con el
 * deslizador la llevas tú.
 */

const PIECES = [
  { id: "time", label: "Hora" },
  { id: "name", label: "Cliente" },
  { id: "service", label: "Servicio" },
  { id: "status", label: "Estado" },
  { id: "button", label: "Botón" },
] as const;
type PieceId = (typeof PIECES)[number]["id"];
type Ratios = Partial<Record<PieceId, number>>;

const TEXT_MIN = 4.5;
const LIFT_PX = 90;
const BREATH_MS = 7000;
const MIN_ALPHA = 0.25;

type Layer = "base" | "ink";
type Register = (id: PieceId) => (node: HTMLElement | null) => void;

interface InkProps {
  id: PieceId;
  layer: Layer;
  alpha: number;
  ratio: number;
  exploded: boolean;
  register?: Register;
  className?: string;
  children: React.ReactNode;
}

/**
 * Un texto de la tarjeta. En la capa de fondo ocupa su sitio sin verse (y es el que se mide: detrás
 * tiene el fondo de verdad); en la de tinta se ve, con su hilo hasta el fondo y su medida.
 */
function Ink({ id, layer, alpha, ratio, exploded, register, className, children }: InkProps) {
  if (layer === "base") {
    return (
      <span ref={register?.(id)} className={cn("invisible", className)}>
        {children}
      </span>
    );
  }
  const ok = ratio >= TEXT_MIN;
  const tone = ok ? "success" : levelOf(ratio).tone;
  return (
    <span className={cn("relative [transform-style:preserve-3d]", className)}>
      <span style={{ opacity: alpha }}>{children}</span>
      {/* El hilo: cae desde el texto hasta la capa de fondo. */}
      <span
        aria-hidden
        className={cn(
          "absolute left-3 top-1/2 w-0 origin-top border-l-2 border-dashed transition-opacity duration-500",
          exploded ? "opacity-100" : "opacity-0",
          ok ? "border-success/70" : "border-destructive/80"
        )}
        style={{ height: LIFT_PX, transform: "rotateX(-90deg)" }}
      />
      <span
        aria-hidden
        className={cn(
          "absolute -top-4 left-full ml-1.5 whitespace-nowrap rounded-full bg-surface shadow-card ring-1 ring-border/60 transition-opacity duration-500",
          exploded ? "opacity-100" : "opacity-0"
        )}
      >
        <span className={cn("block rounded-full px-1.5 py-px font-mono text-[10px] font-bold tabular-nums", TONE_CLASSES[tone].chip)}>{ratio.toFixed(1)}</span>
      </span>
    </span>
  );
}

interface CardLayerProps {
  layer: Layer;
  alpha: number;
  ratios: Ratios;
  exploded: boolean;
  register?: Register;
}

/** La cita, en una de sus dos capas: las dos tienen la misma maqueta, así quedan una sobre otra. */
function CardLayer({ layer, alpha, ratios, exploded, register }: CardLayerProps) {
  const base = layer === "base";
  const ink = (id: PieceId, className: string, children: React.ReactNode) => (
    <Ink id={id} layer={layer} alpha={alpha} ratio={ratios[id] ?? 0} exploded={exploded} register={register} className={className}>
      {children}
    </Ink>
  );
  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col gap-2 rounded-2xl p-5 pl-7 [transform-style:preserve-3d]",
        base ? "border border-border bg-surface shadow-premium" : "border border-dashed transition-colors duration-500",
        !base && (exploded ? "border-primary/50 bg-primary/[0.04]" : "border-transparent")
      )}
    >
      {base && <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 rounded-l-2xl bg-success" />}
      <span
        aria-hidden
        className={cn(
          "absolute -top-3 right-4 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-card transition-opacity duration-500",
          base ? "bg-surface text-text-secondary ring-1 ring-border" : "bg-primary text-primary-foreground",
          exploded ? "opacity-100" : "opacity-0"
        )}
      >
        {base ? "Fondo" : "Tinta"}
      </span>
      {ink("time", "self-start text-xs font-medium text-text-muted", "10:30 – 11:15")}
      {ink("name", "self-start font-heading text-lg font-bold text-text-primary", "Santiago Pérez")}
      {ink("service", "self-start text-sm text-text-secondary", "Corte + barba · Mateo")}
      <div className="mt-auto flex items-center justify-between gap-3 [transform-style:preserve-3d]">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold [transform-style:preserve-3d]", base && "bg-success/10")}>
          <span className={cn("inline-flex text-success-text", base && "invisible")} style={base ? undefined : { opacity: alpha }}>
            <ThemaIcon name="success" className="size-3.5" />
          </span>
          {ink("status", "text-success-text", "Confirmada")}
        </span>
        <span className={cn("inline-flex rounded-xl px-3.5 py-2 text-sm font-semibold [transform-style:preserve-3d]", base && "bg-primary")}>
          {ink("button", "text-primary-foreground", "Cobrar")}
        </span>
      </div>
    </div>
  );
}

function Stage({ exploded, alpha, ratios, register }: { exploded: boolean; alpha: number; ratios: Ratios; register: Register }) {
  return (
    <div className="relative flex h-[420px] w-full min-w-0 items-center justify-center overflow-hidden bg-surface-subtle/40 [perspective:1400px] max-sm:h-[360px]">
      <div className="[transform-style:preserve-3d] max-sm:scale-[0.82]">
        <div
          className="relative h-[200px] w-[320px] transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{ transform: exploded ? "rotateX(56deg) rotateZ(-16deg) translateY(30px)" : "none" }}
        >
          <CardLayer layer="base" alpha={alpha} ratios={ratios} exploded={exploded} register={register} />
          <div
            className="absolute inset-0 transition-transform duration-1000 ease-out-expo [transform-style:preserve-3d] motion-reduce:transition-none"
            style={{ transform: `translateZ(${exploded ? LIFT_PX : 0}px)` }}
          >
            <CardLayer layer="ink" alpha={alpha} ratios={ratios} exploded={exploded} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** La tinta que respira sola: baja hasta `MIN_ALPHA` y vuelve, hasta que alguien toca el deslizador. */
function useBreath(held: boolean): [number, (value: number) => void] {
  const [alpha, setAlpha] = React.useState(1);
  React.useEffect(() => {
    if (held || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const phase = ((now - start) % BREATH_MS) / BREATH_MS;
      const wave = (1 - Math.cos(phase * Math.PI * 2)) / 2;
      setAlpha(1 - wave * (1 - MIN_ALPHA));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [held]);
  return [alpha, setAlpha];
}

function ViewToggle({ exploded, onChange }: { exploded: boolean; onChange: (value: boolean) => void }) {
  return (
    <div role="radiogroup" aria-label="Vista de la tarjeta" className="relative flex self-start rounded-full border border-border/60 bg-card/70 p-1 text-xs font-semibold">
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-primary transition-transform duration-500 ease-out-expo motion-reduce:transition-none"
        style={{ transform: exploded ? "translateX(100%)" : "none" }}
      />
      {[
        { value: false, label: "Armada" },
        { value: true, label: "Desarmada" },
      ].map((option) => (
        <button
          key={option.label}
          type="button"
          role="radio"
          aria-checked={exploded === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "relative w-24 rounded-full py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            exploded === option.value ? "text-primary-foreground" : "text-text-secondary hover:text-text-primary"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function ContrastGauge() {
  const nodes = React.useRef<Partial<Record<PieceId, HTMLElement | null>>>({});
  const [samples, setSamples] = React.useState<Partial<Record<PieceId, Measure>>>({});
  const [exploded, setExploded] = React.useState(true);
  const [held, setHeld] = React.useState(false);
  const [alpha, setAlpha] = useBreath(held);

  const remeasure = React.useCallback(() => {
    const next: Partial<Record<PieceId, Measure>> = {};
    for (const piece of PIECES) {
      const node = nodes.current[piece.id];
      if (node) next[piece.id] = measure(node);
    }
    setSamples(next);
  }, []);
  useRemeasure(remeasure);
  // La sección entra con una transición: se vuelve a medir cuando ya se ve, con sus colores finales.
  React.useEffect(() => {
    const timers = [400, 1200].map((ms) => window.setTimeout(remeasure, ms));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [remeasure]);

  const register: Register = (id) => (node) => {
    nodes.current[id] = node;
  };
  const ratios: Ratios = {};
  for (const piece of PIECES) {
    const sample = samples[piece.id];
    if (sample) ratios[piece.id] = ratioAtAlpha(sample, alpha);
  }
  const passing = PIECES.filter((piece) => (ratios[piece.id] ?? 0) >= TEXT_MIN).length;

  return (
    <GlowCard className="grid grid-cols-[minmax(0,1fr)] xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <Stage exploded={exploded} alpha={alpha} ratios={ratios} register={register} />

      <div className="flex min-w-0 flex-col gap-5 border-t border-border/50 p-6 sm:p-8 xl:border-l xl:border-t-0">
        <div className="flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className={cn("font-heading text-6xl font-bold leading-none tabular-nums", passing === PIECES.length ? "text-text-primary" : "text-destructive-text")}>{passing}</span>
            <span className="font-heading text-2xl font-bold text-text-muted">/ {PIECES.length}</span>
          </div>
          <span className="pb-1 text-sm font-semibold text-text-secondary">pasan AA</span>
        </div>

        <ul className="flex flex-col gap-3">
          {PIECES.map((piece) => {
            const ratio = ratios[piece.id] ?? 0;
            const tone = ratio >= TEXT_MIN ? "success" : levelOf(ratio).tone;
            return (
              <li key={piece.id} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2.5rem_5rem] items-center gap-3 text-sm">
                <span className="font-medium text-text-secondary">{piece.label}</span>
                <span className="relative h-2 overflow-hidden rounded-full bg-surface-muted">
                  <span className={cn("absolute inset-0 origin-left rounded-full", TONE_CLASSES[tone].bar)} style={{ transform: `scaleX(${Math.min(1, ratio / SCALE_MAX)})` }} />
                  <span aria-hidden className="absolute inset-y-0 w-px bg-text-primary/50" style={{ left: `${(TEXT_MIN / SCALE_MAX) * 100}%` }} />
                </span>
                <span className="text-right font-mono text-xs font-bold tabular-nums text-text-primary">{ratio.toFixed(1)}</span>
                <LevelChip ratio={ratio} className="justify-self-start" />
              </li>
            );
          })}
        </ul>

        <div className="flex flex-col gap-2 rounded-2xl bg-muted/50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-text-primary">Tinta</span>
            <span className="font-mono text-xs font-bold tabular-nums text-text-secondary">{Math.round(alpha * 100)} %</span>
          </div>
          <Slider
            aria-label="Opacidad de la tinta"
            min={MIN_ALPHA * 100}
            max={100}
            step={1}
            value={[Math.round(alpha * 100)]}
            onValueChange={([value]) => {
              setHeld(true);
              setAlpha(value / 100);
            }}
          />
        </div>

        <ViewToggle exploded={exploded} onChange={setExploded} />
      </div>
    </GlowCard>
  );
}
