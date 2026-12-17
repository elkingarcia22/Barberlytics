import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { useTokens } from "../dos/colorTokens";
import { DURATIONS, EASES, LAYERS, type Ease } from "./motionData";

/**
 * El tiempo del sistema, a la vista: duraciones que corren una al lado de la otra, curvas que se
 * comparan con el mismo recorrido y las capas de apilado. Los valores se leen del tema activo
 * (`src/styles/tokens.css`), no se copian aquí.
 */

const ms = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? parsed : fallback;
};

/** Una píldora de selección con aspecto de radio, para los controles de los bloques. */
function Pills<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: readonly { id: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full border border-border/60 bg-card p-0.5">
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={String(option.id)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.id)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "bg-primary text-primary-foreground" : "text-text-secondary hover:text-text-primary"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Una pista con su ficha. La ficha vive en un carril que mide la pista menos su ancho: así
 * `translateX(100%)` la lleva justo al final sin calcular píxeles.
 */
function Lane({ at, duration, ease, children, reduced }: { at: boolean; duration: number; ease: string; children: React.ReactNode; reduced: boolean }) {
  return (
    <div className="relative h-10 rounded-full border border-border/50 bg-surface-subtle">
      <div
        className="absolute inset-y-0 left-0 right-10 transition-transform motion-reduce:transition-none"
        style={{ transform: at ? "translateX(100%)" : "none", transitionDuration: reduced ? "0ms" : `${duration}ms`, transitionTimingFunction: ease }}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card">{children}</span>
      </div>
    </div>
  );
}

const SPEEDS = [
  { id: 1, label: "Real" },
  { id: 4, label: "×4 más lento" },
] as const;

/** Las cuatro duraciones en carrera: se disparan juntas y cada una llega a su tiempo. */
export function DurationRace() {
  const reduced = useReducedMotion();
  const values = useTokens(DURATIONS.map((item) => item.token));
  const [at, setAt] = React.useState(false);
  const [speed, setSpeed] = React.useState<number>(4);
  return (
    <GlowCard className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Pills label="Velocidad" value={speed} options={SPEEDS} onChange={setSpeed} />
        <Button onClick={() => setAt((value) => !value)}>
          <ThemaIcon name={at ? "arrowLeft" : "arrowRight"} />
          {at ? "Volver" : "Disparar"}
        </Button>
      </div>
      <ul className="space-y-4">
        {DURATIONS.map((item) => {
          const value = ms(values[item.token], item.fallback);
          return (
            <li key={item.token} className="grid gap-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center">
              <div className="min-w-0">
                <p className="flex items-baseline gap-2">
                  <code className="font-mono text-[13px] font-semibold text-text-primary">{item.cls}</code>
                  <span className="font-mono text-xs text-primary">{value}ms</span>
                </p>
                <p className="truncate text-xs text-text-muted">{item.use}</p>
              </div>
              <Lane at={at} duration={value * speed} ease="var(--ease-out-expo)" reduced={reduced}>
                <ThemaIcon name={item.icon} size="sm" tone="inverse" />
              </Lane>
            </li>
          );
        })}
      </ul>
      {reduced && <p className="mt-4 text-xs text-text-muted">Tu sistema pide menos movimiento: las fichas saltan sin recorrido.</p>}
    </GlowCard>
  );
}

/** La curva dibujada en su caja de 0 a 1, con los dos puntos de control. */
function CurvePlot({ ease, active }: { ease: Ease; active: boolean }) {
  const [x1, y1, x2, y2] = ease.points;
  const p = (x: number, y: number) => `${x * 100},${100 - y * 100}`;
  return (
    <svg viewBox="-6 -6 112 112" className={cn("size-16 shrink-0 overflow-visible transition-colors", active ? "text-primary" : "text-text-muted")} aria-hidden>
      <rect x="0" y="0" width="100" height="100" rx="6" className="fill-surface-subtle" />
      <line x1="0" y1="100" x2={x1 * 100} y2={100 - y1 * 100} className="stroke-border" strokeWidth="1.5" />
      <line x1="100" y1="0" x2={x2 * 100} y2={100 - y2 * 100} className="stroke-border" strokeWidth="1.5" />
      <path d={`M0,100 C${p(x1, y1)} ${p(x2, y2)} 100,0`} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const PACE = 1100;

/** Las tres curvas con el mismo recorrido y el mismo tiempo: lo único que cambia es cómo llegan. */
export function EaseRace() {
  const reduced = useReducedMotion();
  const [at, setAt] = React.useState(false);
  const [focus, setFocus] = React.useState<string>(EASES[0].token);
  return (
    <GlowCard className="p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">Mismo trayecto, {PACE}ms cada una, a cámara lenta.</p>
        <Button onClick={() => setAt((value) => !value)}>
          <ThemaIcon name={at ? "arrowLeft" : "arrowRight"} />
          {at ? "Volver" : "Disparar"}
        </Button>
      </div>
      <ul className="space-y-4">
        {EASES.map((ease) => {
          const active = ease.token === focus;
          return (
            <li
              key={ease.token}
              onPointerEnter={() => setFocus(ease.token)}
              className={cn("grid gap-3 rounded-2xl border p-3 transition-colors sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)] sm:items-center", active ? "border-primary/50 bg-card" : "border-transparent")}
            >
              <div className="flex min-w-0 items-center gap-3">
                <CurvePlot ease={ease} active={active} />
                <div className="min-w-0">
                  <code className="block font-mono text-[13px] font-semibold text-text-primary">{ease.cls}</code>
                  <span className="block text-xs text-text-secondary">{ease.use}</span>
                  <span className="block truncate font-mono text-[10.5px] text-text-muted">cubic-bezier({ease.points.join(", ")})</span>
                </div>
              </div>
              <Lane at={at} duration={PACE} ease={`var(${ease.token})`} reduced={reduced}>
                <ThemaIcon name="scissors" size="sm" tone="inverse" />
              </Lane>
            </li>
          );
        })}
      </ul>
    </GlowCard>
  );
}

/** Las capas de apilado: de la que está más abajo a la que siempre gana. Toca una para levantarla. */
export function LayerStack() {
  const values = useTokens(LAYERS.map((item) => item.token));
  const [picked, setPicked] = React.useState(LAYERS.length - 1);
  const layer = LAYERS[picked];
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
      <div className="relative h-[340px] [perspective:1200px]" aria-hidden>
        {LAYERS.map((item, i) => (
          <div
            key={item.token}
            onClick={() => setPicked(i)}
            className={cn(
              "absolute inset-x-[8%] h-[96px] cursor-pointer rounded-2xl border shadow-premium transition-[transform,opacity] duration-slow ease-out-expo motion-reduce:transition-none",
              i === picked ? "border-primary bg-surface-muted" : "border-border/70 bg-surface"
            )}
            style={{
              top: 236 - i * 26,
              transform: `rotateX(48deg) rotateZ(-8deg) translateZ(${i === picked ? 36 : 0}px)`,
              opacity: i <= picked ? 1 : 0.45,
            }}
          >
            <span className="absolute left-4 top-2 font-mono text-xs font-semibold text-text-primary">{item.cls}</span>
            <span className="absolute right-4 top-2 font-mono text-[11px] text-text-muted">{values[item.token] || item.value}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4">
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:grid-cols-2">
          {LAYERS.map((item, i) => (
            <li key={item.token}>
              <button
                type="button"
                onClick={() => setPicked(i)}
                aria-pressed={i === picked}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  i === picked ? "border-primary/60 bg-card text-text-primary" : "border-border/50 text-text-secondary hover:text-text-primary"
                )}
              >
                {item.cls.replace("z-", "")}
                <span className="text-text-muted">{values[item.token] || item.value}</span>
              </button>
            </li>
          ))}
        </ul>
        <GlowCard className="p-5" aria-live="polite">
          <p className="font-mono text-xs text-primary">{layer.token} · {values[layer.token] || layer.value}</p>
          <p className="mt-1 font-heading text-xl font-bold text-text-primary">{layer.name}</p>
          <p className="mt-1 text-sm text-text-secondary">{layer.use}</p>
          <p className="mt-3 text-xs text-text-muted">
            Clase <code className="font-mono text-text-primary">{layer.cls}</code>. Nunca <code className="font-mono">z-[…]</code>: <code className="font-mono">npm run check</code> lo marca en producto.
          </p>
        </GlowCard>
      </div>
    </div>
  );
}
