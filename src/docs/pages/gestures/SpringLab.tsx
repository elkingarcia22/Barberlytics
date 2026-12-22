import * as React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { GlowCard } from "../dos/DosBits";
import { SPRINGS, springCurve, springSettleMs, type AppSpring } from "./gesturesData";

/**
 * Resorte o duración: la misma ficha soltada a la vez con los dos resortes de la app y con la curva
 * de la web. El resorte arranca con la velocidad del dedo; la curva siempre arranca igual.
 */
const EXPO = [0.16, 1, 0.3, 1] as const;
const WEB_MS = 300;
const GRAPH_S = 0.6;
const GRAPH = { width: 120, height: 48 };

const pathOf = (values: readonly number[]) =>
  values.map((value, index) => `${index === 0 ? "M" : "L"}${((index / (values.length - 1)) * GRAPH.width).toFixed(1)},${(GRAPH.height - value * (GRAPH.height - 8)).toFixed(1)}`).join("");

interface Lane {
  id: string;
  label: string;
  use: string;
  spec: string;
  ms: number;
  path: string;
  transition: React.ComponentProps<typeof motion.div>["transition"];
}

const springLane = (spring: AppSpring): Lane => ({
  id: spring.id,
  label: spring.label,
  use: spring.use,
  spec: `damping ${spring.damping} · stiffness ${spring.stiffness}${spring.mass === 1 ? "" : ` · mass ${spring.mass}`}`,
  ms: springSettleMs(spring),
  path: pathOf(springCurve(spring, GRAPH_S).filter((_, index) => index % 4 === 0)),
  transition: { type: "spring", damping: spring.damping, stiffness: spring.stiffness, mass: spring.mass },
});

const LANES: readonly Lane[] = [
  ...SPRINGS.map(springLane),
  {
    id: "curva",
    label: "Curva de la web",
    use: "Lo que se mueve solo, sin que nadie lo suelte: una hoja que entra.",
    spec: "duration-normal · ease-out-expo",
    ms: WEB_MS,
    path: `M0,${GRAPH.height} C${0.16 * (GRAPH.width / 2)},8 ${0.3 * (GRAPH.width / 2)},8 ${GRAPH.width / 2},8 L${GRAPH.width},8`,
    transition: { duration: WEB_MS / 1000, ease: [...EXPO] },
  },
];

export function SpringLab() {
  const reduced = useReducedMotion();
  const [atEnd, setAtEnd] = React.useState(false);
  return (
    <GlowCard>
      <ul className="divide-y divide-border/50">
        {LANES.map((lane) => (
          <li key={lane.id} className="grid items-center gap-x-6 gap-y-4 p-5 md:grid-cols-[minmax(0,1fr)_120px_minmax(0,1.2fr)]">
            <div className="min-w-0">
              <p className="flex items-baseline gap-2">
                <span className="font-heading text-lg font-bold text-text-primary">{lane.label}</span>
                <span className="font-mono text-xs tabular-nums text-text-muted">{lane.ms} ms</span>
              </p>
              <p className="mt-0.5 text-sm text-text-secondary">{lane.use}</p>
              <code className="mt-1 block font-mono text-[11px] text-text-muted">{lane.spec}</code>
            </div>
            <svg viewBox={`0 0 ${GRAPH.width} ${GRAPH.height}`} aria-hidden className="h-12 w-28 overflow-visible text-primary">
              <line x1="0" x2={GRAPH.width} y1="8" y2="8" strokeDasharray="3 4" className="stroke-border-strong" />
              <path d={lane.path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <div className="relative h-12 rounded-full border border-border/50 bg-surface-subtle">
              <motion.div className="absolute inset-y-0 left-0 right-12" initial={false} animate={{ x: atEnd ? "100%" : "0%" }} transition={reduced ? { duration: 0 } : lane.transition}>
                <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card">
                  <ThemaIcon name="arrowRight" size="sm" tone="inverse" />
                </span>
              </motion.div>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/50 p-5">
        <p className="max-w-lg text-sm text-text-secondary">El resorte sigue con la velocidad que traía el dedo. Por eso lo arrastrado se suelta con resorte y lo que entra solo, con curva.</p>
        <Button size="sm" onClick={() => setAtEnd((value) => !value)}>
          <ThemaIcon name={atEnd ? "arrowLeft" : "arrowRight"} size="sm" tone="inverse" />
          Soltar las tres
        </Button>
      </div>
    </GlowCard>
  );
}
