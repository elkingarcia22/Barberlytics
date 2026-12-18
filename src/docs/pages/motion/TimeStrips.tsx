import * as React from "react";
import { motion } from "framer-motion";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { useTokens } from "../dos/colorTokens";
import { DURATIONS, EASES, type Ease } from "./motionData";

/**
 * Duraciones y curvas en franjas, como los radios y el espaciado: cada franja cerrada dice lo
 * suyo y la abierta lo pone a correr en bucle. Los valores se leen del tema activo.
 */

const ms = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? parsed : fallback;
};

const SPEED_OPTIONS = [
  { value: "1", label: "Real" },
  { value: "4", label: "×4 más lento" },
];
/** La pausa entre ida y vuelta, para que el ojo lea dónde llegó. */
const REST_S = 0.7;
const MAX_MS = 500;

/** Una ficha que va y vuelve por su pista. El carril mide la pista menos la ficha: x 100% es el final. */
function Loop({ duration, ease, icon }: { duration: number; ease: readonly [number, number, number, number]; icon: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <div className="relative h-12 w-full rounded-full border border-border/50 bg-surface-subtle">
      <motion.div
        className="absolute inset-y-0 left-0 right-12"
        initial={{ x: "0%" }}
        animate={reduced ? { x: "0%" } : { x: ["0%", "100%"] }}
        transition={{ duration: duration / 1000, ease: [...ease], repeat: Infinity, repeatType: "reverse", repeatDelay: REST_S }}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card">{icon}</span>
      </motion.div>
    </div>
  );
}

interface Strip {
  key: string;
  cls: string;
  short: string;
  value: string;
  use: string;
  closed: React.ReactNode;
  open: React.ReactNode;
}

function Strips({ label, items, open, onOpen }: { label: string; items: Strip[]; open: number; onOpen: (index: number) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex h-[520px] flex-col gap-2 lg:h-[300px] lg:flex-row">
      {items.map((item, index) => {
        const selected = index === open;
        return (
          <button
            key={item.key}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${item.cls}, ${item.value}`}
            onClick={() => onOpen(index)}
            className={cn(
              "dos-spill relative flex min-h-0 min-w-0 basis-0 overflow-hidden rounded-3xl border p-5 text-left transition-[flex-grow,border-color,background-color] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
              selected ? "grow-[4] border-primary/60 bg-primary/10" : "grow border-border/60 bg-surface hover:grow-[1.2] hover:border-border-strong"
            )}
            style={{ "--i": index } as React.CSSProperties}
          >
            {selected ? (
              <span className="dos-rise flex size-full flex-col justify-between gap-4">
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <code className="block font-mono text-xs font-semibold text-primary">{item.cls}</code>
                    <span className="mt-1 block font-heading text-4xl font-bold tabular-nums text-text-primary">{item.value}</span>
                    <span className="mt-1 block text-sm text-text-secondary">{item.use}</span>
                  </span>
                </span>
                {item.open}
              </span>
            ) : (
              <span className="flex size-full items-center justify-between gap-3 lg:flex-col lg:items-start">
                <code className="font-mono text-xs font-semibold text-text-secondary">{item.short}</code>
                {item.closed}
                <span className="font-mono text-[11px] tabular-nums text-text-muted">{item.value}</span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Las cuatro duraciones: la abierta corre en bucle; la barra de cada cerrada mide su tiempo. */
export function DurationStrips() {
  const values = useTokens(DURATIONS.map((item) => item.token));
  const [open, setOpen] = React.useState(2);
  const [speed, setSpeed] = React.useState("4");
  const items: Strip[] = DURATIONS.map((item) => {
    const value = ms(values[item.token], item.fallback);
    return {
      key: item.token,
      cls: item.cls,
      short: item.cls.replace("duration-", ""),
      value: `${value}ms`,
      use: item.use,
      closed: <span aria-hidden className="h-1.5 w-[var(--w)] rounded-full bg-primary/70 lg:h-[var(--s)] lg:w-1.5" style={{ "--w": `${(value / MAX_MS) * 40}%`, "--s": `${(value / MAX_MS) * 120}px` } as React.CSSProperties} />,
      open: <Loop key={`${item.token}-${speed}`} duration={value * Number(speed)} ease={EASES[0].points} icon={<ThemaIcon name={item.icon} size="sm" tone="inverse" />} />,
    };
  });
  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl size="sm" ariaLabel="Velocidad" options={SPEED_OPTIONS} value={speed} onChange={setSpeed} className="self-start" />
      <Strips label="Duraciones" items={items} open={open} onOpen={setOpen} />
    </div>
  );
}

/** La curva en su caja de 0 a 1, con los dos puntos de control. */
function Curve({ ease, size = "size-16" }: { ease: Ease; size?: string }) {
  const [x1, y1, x2, y2] = ease.points;
  const p = (x: number, y: number) => `${x * 100},${100 - y * 100}`;
  return (
    <svg viewBox="-6 -6 112 112" className={cn(size, "shrink-0 overflow-visible text-primary")} aria-hidden>
      <rect x="0" y="0" width="100" height="100" rx="8" className="fill-surface-subtle" />
      <line x1="0" y1="100" x2={x1 * 100} y2={100 - y1 * 100} className="stroke-border" strokeWidth="1.5" />
      <line x1="100" y1="0" x2={x2 * 100} y2={100 - y2 * 100} className="stroke-border" strokeWidth="1.5" />
      <circle cx={x1 * 100} cy={100 - y1 * 100} r="3.5" className="fill-text-muted" />
      <circle cx={x2 * 100} cy={100 - y2 * 100} r="3.5" className="fill-text-muted" />
      <path d={`M0,100 C${p(x1, y1)} ${p(x2, y2)} 100,0`} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

const CURVE_MS = 1100;
const EASE_NAMES = ["Entrar", "Cambiar", "Irse"];

/** Las tres curvas: mismo recorrido y mismo tiempo; la abierta corre con la suya. */
export function EaseStrips() {
  const [open, setOpen] = React.useState(0);
  const items: Strip[] = EASES.map((ease, index) => ({
    key: ease.token,
    cls: ease.cls,
    short: ease.cls.replace("ease-", ""),
    value: EASE_NAMES[index],
    use: `${ease.use} · cubic-bezier(${ease.points.join(", ")})`,
    closed: <Curve ease={ease} size="size-10" />,
    open: (
      <span className="flex items-center gap-4">
        <Curve ease={ease} size="size-20" />
        <Loop duration={CURVE_MS} ease={ease.points} icon={<ThemaIcon name="arrowRight" size="sm" tone="inverse" />} />
      </span>
    ),
  }));
  return <Strips label="Curvas" items={items} open={open} onOpen={setOpen} />;
}
