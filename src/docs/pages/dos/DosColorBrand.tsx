import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { THEME_PRESETS, ThemeSwatch, useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { LevelChip } from "./contrastKit";
import { measure, useRemeasure } from "./contrastMeasure";
import { mixStops, toHex, useCopy, useTokens } from "./colorTokens";

/**
 * Marca: el primario vivo. El escenario responde al puntero (encima, presionado) igual que un botón,
 * la lista de estados lleva un indicador que se desliza y el gradiente se recorre con el dedo para
 * leer el color de cualquier punto.
 */

type BrandState = "rest" | "hover" | "pressed";

const STATES: readonly { id: BrandState; name: string; token: string; cls: string; note: string }[] = [
  { id: "rest", name: "Reposo", token: "--color-brand", cls: "bg-primary", note: "La acción principal, quieta." },
  { id: "hover", name: "Encima", token: "--color-brand-hover", cls: "bg-brand-hover", note: "El puntero pasa por encima." },
  { id: "pressed", name: "Presionado", token: "--color-brand-pressed", cls: "bg-brand-pressed", note: "Mientras se pulsa." },
];

const STOPS = ["--color-brand-gradient-from", "--color-brand-gradient-via", "--color-brand-gradient-to"] as const;
const STOP_NAMES = ["Desde", "Medio", "Hasta"] as const;

/** Mientras nadie toca el escenario, los estados se van turnando solos. */
const AUTO_MS = 2400;
const ROW_HEIGHT_REM = 4.25;

function useAutoCycle(count: number, paused: boolean): [number, (index: number) => void] {
  const [index, setIndex] = React.useState(0);
  React.useEffect(() => {
    if (paused || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % count), AUTO_MS);
    return () => window.clearInterval(timer);
  }, [count, paused]);
  return [index, setIndex];
}

function BrandStage() {
  const values = useTokens(STATES.map((state) => state.token));
  const [copied, copy] = useCopy();
  const [touched, setTouched] = React.useState(false);
  const [pointer, setPointer] = React.useState<BrandState | null>(null);
  const [auto, setAuto] = useAutoCycle(STATES.length, touched);
  const [ripple, setRipple] = React.useState<{ x: number; y: number; key: number } | null>(null);
  const hexRef = React.useRef<HTMLSpanElement>(null);
  const [ratio, setRatio] = React.useState(0);

  const current = pointer ?? STATES[auto].id;
  const state = STATES.find((item) => item.id === current) ?? STATES[0];
  const hex = toHex(values[state.token]);
  // El texto encima, medido sobre el escenario cuando termina de cambiar de color.
  useRemeasure(() => hexRef.current && setRatio(measure(hexRef.current).ratio), current);

  const take = () => setTouched(true);
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    take();
    const rect = event.currentTarget.getBoundingClientRect();
    setRipple({ x: event.clientX - rect.left, y: event.clientY - rect.top, key: Date.now() });
    setPointer("pressed");
  };

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div
        role="presentation"
        onPointerEnter={() => {
          take();
          setPointer("hover");
        }}
        onPointerLeave={() => setPointer(null)}
        onPointerDown={onPointerDown}
        onPointerUp={() => setPointer("hover")}
        className={cn(
          "relative flex min-h-[300px] cursor-pointer select-none flex-col justify-between overflow-hidden rounded-3xl p-6 text-primary-foreground transition-[background-color,transform] duration-500 ease-out-expo motion-reduce:transition-none lg:m-2",
          state.cls,
          current === "pressed" && "scale-[0.985]"
        )}
      >
        {ripple && (
          <span
            key={ripple.key}
            aria-hidden
            className="dos-ripple pointer-events-none absolute size-24 rounded-full bg-primary-foreground/25"
            style={{ left: ripple.x - 48, top: ripple.y - 48 }}
          />
        )}
        <div className="relative flex items-start justify-between gap-3">
          <span key={current} className="dos-rise flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] opacity-75">{state.name}</span>
            <span ref={hexRef} className="mt-1 font-mono text-4xl font-bold tracking-tight sm:text-5xl">
              {copied === hex ? "Copiado" : hex}
            </span>
            {!touched && (
              <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-foreground/15 px-2.5 py-1 text-xs font-medium">
                <span className="size-1.5 animate-pulse rounded-full bg-primary-foreground motion-reduce:animate-none" />
                Pasa por encima y presiona
              </span>
            )}
          </span>
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => copy(hex)}
            aria-label={`Copiar ${hex}`}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
          >
            <ThemaIcon name={copied === hex ? "check" : "copy"} className="size-4" />
          </button>
        </div>
        <div className="relative flex flex-wrap items-end justify-between gap-3">
          <span>
            <span className="block text-sm font-semibold">{state.note}</span>
            <span className="block font-mono text-xs opacity-75">{state.cls} · {state.token}</span>
          </span>
          <span className="flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1.5 text-xs font-semibold tabular-nums">
            Texto encima {ratio ? ratio.toFixed(1) : "…"} : 1
            <LevelChip ratio={ratio} className="bg-primary-foreground/20 text-primary-foreground" />
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4 lg:py-6">
        <div role="radiogroup" aria-label="Estado del primario" className="relative flex flex-col">
          {/* El indicador se desliza al estado que se ve en el escenario. */}
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 rounded-2xl border border-primary/40 bg-primary/10 shadow-card transition-transform duration-500 ease-out-expo motion-reduce:transition-none"
            style={{ height: `${ROW_HEIGHT_REM}rem`, transform: `translateY(${STATES.indexOf(state) * ROW_HEIGHT_REM}rem)` }}
          />
          {STATES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={item.id === current}
              onClick={() => {
                take();
                setAuto(index);
              }}
              className="relative flex items-center gap-3 rounded-2xl px-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ height: `${ROW_HEIGHT_REM}rem` }}
            >
              <span className={cn("size-10 shrink-0 rounded-xl border border-border/60 transition-transform duration-300", item.cls, item.id === current && "scale-110")} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-text-primary">{item.name}</span>
                <span className="block truncate font-mono text-[11px] text-text-muted">{item.cls}</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-text-secondary">{toHex(values[item.token])}</span>
            </button>
          ))}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-border p-4">
          <Button>Cobrar</Button>
          <p className="min-w-0 flex-1 text-xs text-text-muted">El mismo primario en un botón de verdad: pásale el puntero y púlsalo.</p>
        </div>
      </div>
    </GlowCard>
  );
}

function GradientScrubber() {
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
                <span className="block text-xs font-semibold text-text-primary">{STOP_NAMES[index]}</span>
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
      <BrandStage />
      <GradientScrubber />
      <ThemePicker />
    </div>
  );
}
