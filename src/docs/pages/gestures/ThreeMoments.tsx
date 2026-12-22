import * as React from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";

/** Los tres momentos de un gesto, con una hoja de verdad: al tocar, al mover y al soltar. */
type Phase = "touch" | "follow" | "release";

const PHASES: readonly { id: Phase; name: string; time: string; body: string }[] = [
  { id: "touch", name: "Al tocar", time: "Al instante", body: "Algo cambia apenas se apoya el dedo: el fondo, el asa. Si no responde, la persona vuelve a tocar." },
  { id: "follow", name: "Al mover", time: "1 a 1, sin curva", body: "La pieza va pegada al dedo. Una duración aquí se siente como arrastrar con una cuerda." },
  { id: "release", name: "Al soltar", time: "Con resorte", body: "Termina el camino o vuelve a su sitio, con la velocidad que traía. Nunca se queda a medias." },
];

const SHEET_HEIGHT = 190;
/** El mismo límite del asa de la web chica (`src/components/ui/sheet-grip.tsx`). */
const DISMISS_PX = 96;

export function ThreeMoments() {
  const reduced = useReducedMotion();
  const y = useMotionValue(0);
  const start = React.useRef<number | null>(null);
  const [phase, setPhase] = React.useState<Phase | null>(null);
  const [isOpen, setIsOpen] = React.useState(true);

  const settle = (open: boolean) => {
    setPhase("release");
    setIsOpen(open);
    animate(y, open ? 0 : SHEET_HEIGHT, reduced ? { duration: 0 } : { type: "spring", damping: 24, stiffness: 240 });
  };
  const onPointerDown = (event: React.PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    y.stop();
    start.current = event.clientY - y.get();
    setPhase("touch");
  };
  const onPointerMove = (event: React.PointerEvent) => {
    if (start.current === null) return;
    const next = Math.min(SHEET_HEIGHT, Math.max(0, event.clientY - start.current));
    if (next > 2) setPhase("follow");
    y.set(next);
  };
  const onPointerUp = () => {
    if (start.current === null) return;
    start.current = null;
    settle(y.get() < DISMISS_PX);
  };

  return (
    <GlowCard className="grid lg:grid-cols-2">
      <div className="relative min-h-80 overflow-hidden bg-surface-subtle p-5">
        <p className="text-sm font-semibold text-text-primary">Agenda de hoy</p>
        <ul aria-hidden className="mt-3 space-y-2">
          {["9:00 · Andrés Gómez", "9:45 · Carlos Rojas", "10:30 · Julián Mora"].map((row) => (
            <li key={row} className="rounded-xl border border-border/60 bg-card px-4 py-2.5 text-sm text-text-secondary">
              {row}
            </li>
          ))}
        </ul>
        {!isOpen && (
          <Button size="sm" variant="outline" className="mt-4" onClick={() => settle(true)}>
            Abrir otra vez
          </Button>
        )}
        <motion.div style={{ y, height: SHEET_HEIGHT, backgroundColor: "hsl(var(--popover))" }} className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-border/60 shadow-drawer">
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="flex h-11 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
          >
            <span className={cn("h-1.5 rounded-full transition-all duration-fast motion-reduce:transition-none", phase === "touch" || phase === "follow" ? "w-14 bg-primary" : "w-10 bg-border-strong")} />
          </div>
          <div className="px-5">
            <p className="font-semibold text-text-primary">Andrés Gómez</p>
            <p className="text-sm text-text-muted">Corte clásico · 9:00 a. m.</p>
            <Button size="sm" className="mt-4" disabled={!isOpen} onClick={() => settle(false)}>
              Cerrar la hoja
            </Button>
          </div>
        </motion.div>
      </div>
      <ol className="flex flex-col justify-center gap-2 border-t border-border/50 p-5 lg:border-l lg:border-t-0">
        {PHASES.map((item, index) => (
          <li key={item.id} className={cn("rounded-2xl border p-4 transition-colors duration-fast motion-reduce:transition-none", phase === item.id ? "border-primary/60 bg-primary/10" : "border-transparent")}>
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-text-primary">
                {index + 1}. {item.name}
              </span>
              <span className={cn("text-xs font-medium", phase === item.id ? "text-primary" : "text-text-muted")}>{item.time}</span>
            </p>
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">{item.body}</p>
          </li>
        ))}
      </ol>
    </GlowCard>
  );
}
