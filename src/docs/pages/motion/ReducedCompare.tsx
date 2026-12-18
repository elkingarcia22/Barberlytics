import * as React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ThemaIcon, type IconName } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * El mismo momento dos veces: con movimiento y con «menos movimiento». Se abre el día (tres
 * tarjetas), pasa el puntero por una y entra el panel de la cita. A la izquierda todo recorre su
 * camino; a la derecha queda el cambio de estado, sin recorrido.
 */

const CARDS = [
  { label: "Citas de hoy", value: "18" },
  { label: "Cobrado", value: "$540.000" },
  { label: "En la silla", value: "3" },
];

const EXPO = [0.16, 1, 0.3, 1] as const;
/** Cuándo pasa cada cosa en la escena, en segundos. */
const HOVER_AT = 0.9;
const DRAWER_AT = 1.6;
const RESET_MS = 4200;

function Stage({ calm, run }: { calm: boolean; run: number }) {
  return (
    <div className="relative h-56 overflow-hidden rounded-2xl border border-border/60 bg-background p-4">
      <div className="grid grid-cols-3 gap-2">
        {CARDS.map((card, index) => (
          <motion.div
            key={`${run}-${card.label}`}
            className="rounded-xl border border-border/60 bg-surface-muted px-3 py-2.5"
            initial={calm ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={calm ? { opacity: 1 } : { opacity: 1, y: [10, 0, 0, index === 1 ? -2 : 0, 0] }}
            transition={calm ? { duration: 0 } : { duration: HOVER_AT + 1, times: [0, 0.3, 0.45, 0.55, 0.75], delay: index * 0.09, ease: EXPO }}
          >
            <span className="block truncate text-[11px] text-text-muted">{card.label}</span>
            <span className="block truncate text-sm font-semibold text-text-primary">{card.value}</span>
          </motion.div>
        ))}
      </div>
      <motion.div
        key={`veil-${run}`}
        className="absolute inset-0 bg-foreground/15"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: DRAWER_AT, duration: calm ? 0.001 : 0.3 }}
      />
      <motion.div
        key={`drawer-${run}`}
        className="absolute inset-y-0 right-0 w-[46%] border-l border-primary/30 p-4 shadow-drawer"
        style={{ backgroundColor: "hsl(var(--popover))" }}
        initial={calm ? { opacity: 0, x: 0 } : { x: "105%" }}
        animate={calm ? { opacity: 1 } : { x: "0%" }}
        transition={{ delay: DRAWER_AT, duration: calm ? 0.001 : 0.5, ease: EXPO }}
      >
        <span className="block text-sm font-semibold text-text-primary">Andrés Gómez</span>
        <span className="block text-xs text-text-muted">Corte clásico · 10:30</span>
        <span className="mt-4 block h-7 rounded-md bg-primary" />
      </motion.div>
    </div>
  );
}

const CHANGES: { icon: IconName; what: string; normal: string; calm: string }[] = [
  { icon: "layers", what: "Drawers y diálogos", normal: "Recorren su camino en 300–500 ms.", calm: "Aparecen en 1 ms: Radix sigue esperando el final para desmontar." },
  { icon: "queue", what: "Cascadas y filas", normal: "Entran escalonadas, 90 ms una tras otra.", calm: "Aparecen de una vez." },
  { icon: "pointer", what: "Hover de tarjeta", normal: "Sube 1 px con un lavado del primario.", calm: "Solo cambia el color, sin elevación." },
];

export function ReducedCompare() {
  const system = useReducedMotion();
  const [run, setRun] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setRun((value) => value + 1), RESET_MS);
    return () => window.clearTimeout(timer);
  }, [run]);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        {[false, true].map((calm) => (
          <figure key={String(calm)} className={cn("flex flex-col gap-3 rounded-3xl border p-4", calm ? "border-primary/50 bg-primary/5" : "border-border/60 bg-surface")}>
            <figcaption className="flex items-center justify-between gap-3 px-1">
              <span className="text-sm font-semibold text-text-primary">{calm ? "Menos movimiento" : "Con movimiento"}</span>
              <code className="font-mono text-[11px] text-text-muted">{calm ? "prefers-reduced-motion: reduce" : "por defecto"}</code>
            </figcaption>
            <Stage calm={calm || system} run={run} />
          </figure>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">{system ? "Tu sistema ya pide menos movimiento: las dos escenas van quietas." : "Se repite solo. Mira cómo a la derecha queda el cambio, no el recorrido."}</p>
        <Button size="sm" variant="outline" onClick={() => setRun((value) => value + 1)}>
          <ThemaIcon name="refresh" size="sm" />
          Repetir
        </Button>
      </div>
      <ul className="grid gap-3 md:grid-cols-3">
        {CHANGES.map((change) => (
          <li key={change.what} className="flex flex-col gap-3 rounded-3xl border border-border/60 bg-surface p-5">
            <span className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <ThemaIcon name={change.icon} size="sm" />
              </span>
              <span className="text-sm font-semibold text-text-primary">{change.what}</span>
            </span>
            <span className="grid gap-2 text-[13px] leading-snug">
              <span className="text-text-muted">{change.normal}</span>
              <span className="flex items-start gap-1.5 text-text-primary">
                <ThemaIcon name="arrowRight" size="xs" tone="primary" className="mt-0.5 shrink-0" />
                {change.calm}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
