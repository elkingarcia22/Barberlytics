import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { RULES, ruleAnchor } from "./rules";

/**
 * La portada: una cita de la barbería que se despieza, una parte por regla. Entra armada y se
 * abre; las reglas se encienden solas por turnos. Pasar por una regla la resalta; tocarla lleva a
 * su franja. El botón la vuelve a armar.
 */

const CYCLE_MS = 2600;
const INTRO_MS = 1400;

/**
 * La tarjeta despiezada: cada regla cuida una parte. Armada se ve la cita entera; despiezada, cada
 * parte sale hacia afuera con su número y su regla, como un plano de montaje.
 */
const LAYER_PART: Record<string, { pos: string; out: string; node: React.ReactNode }> = {
  iconos: {
    pos: "left-[6%] top-[9%]", out: "translate(-70px, -56px)",
    node: (
      <span className="flex size-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
        <ThemaIcon name="scissors" />
      </span>
    ),
  },
  sistema: { pos: "right-[6%] top-[12%]", out: "translate(64px, -64px)", node: <Badge variant="positive">Confirmada</Badge> },
  color: {
    pos: "left-[6%] top-[37%]", out: "translate(-96px, 14px)",
    node: (
      <span>
        <span className="block text-xs text-text-muted">Total</span>
        <span className="block font-heading text-3xl font-bold text-primary">$30.000</span>
      </span>
    ),
  },
  ia: {
    pos: "right-[6%] top-[45%]", out: "translate(84px, 14px)",
    node: (
      <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary">
        <ThemaIcon name="sparkles" size="xs" /> Ofrécele barba
      </span>
    ),
  },
  piezas: { pos: "inset-x-[6%] top-[63%]", out: "translate(0, 62px)", node: <Button className="pointer-events-none w-full">Cobrar $30.000</Button> },
  validacion: {
    pos: "inset-x-[6%] top-[83%]", out: "translate(0, 104px)",
    node: (
      <span className="flex items-center gap-2 rounded-lg bg-surface-subtle px-3 py-1.5 font-mono text-[11px] text-text-secondary">
        <ThemaIcon name="check" size="xs" tone="positive" /> npm run check · sin problemas
      </span>
    ),
  },
};

function LayeredCard({ active, apart, onPick }: { active: string; apart: boolean; onPick: (id: string) => void }) {
  return (
    <div className="relative flex h-[480px] items-center justify-center sm:px-24 max-sm:h-[340px]">
      <div className="relative aspect-[14/9] w-[360px] shrink-0 -translate-y-6 max-sm:scale-[0.62]">
        <div className={cn("absolute inset-0 rounded-[1.75rem] border shadow-premium transition-all duration-700 ease-out-expo", apart ? "scale-90 border-dashed border-border-strong bg-transparent shadow-none" : "border-border/60 bg-surface")}>
          <span className="absolute left-[22%] top-[11%]">
            <span className="block text-sm font-semibold text-text-primary">Andrés Gómez</span>
            <span className="block text-xs text-text-muted">Corte clásico · 10:30</span>
          </span>
        </div>
        {RULES.map((rule, i) => {
          const part = LAYER_PART[rule.id];
          const isActive = rule.id === active;
          return (
            <span
              key={rule.id}
              className={cn("absolute transition-[transform,opacity] duration-700 ease-out-expo motion-reduce:transition-none", part.pos, apart && !isActive && "opacity-70")}
              style={{ transform: apart ? `${part.out}${isActive ? " scale(1.08)" : ""}` : "none", transitionDelay: `${i * 50}ms` }}
            >
              <button
                type="button"
                tabIndex={apart ? 0 : -1}
                aria-label={`Regla ${i + 1}: ${rule.title}`}
                onMouseEnter={() => onPick(rule.id)}
                onFocus={() => onPick(rule.id)}
                onClick={() => document.getElementById(ruleAnchor(rule.id))?.scrollIntoView({ behavior: "smooth", block: "start" })}
                className={cn(
                  "absolute bottom-full left-1/2 mb-2 flex size-6 -translate-x-1/2 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  apart ? "opacity-100" : "pointer-events-none translate-y-1 opacity-0",
                  isActive ? "bg-primary text-primary-foreground" : "bg-surface-muted text-text-secondary hover:text-text-primary"
                )}
              >
                {i + 1}
              </button>
              <span className={cn("block rounded-xl transition-shadow duration-300", isActive && apart && "ring-2 ring-primary ring-offset-2 ring-offset-background")}>{part.node}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function RulesHero({ actions }: { actions: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [active, setActive] = React.useState(RULES[0].id);
  const [paused, setPaused] = React.useState(false);
  const [apart, setApart] = React.useState(false);

  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setTimeout(() => setApart(true), INTRO_MS);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  React.useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setInterval(() => {
      setActive((current) => RULES[(RULES.findIndex((rule) => rule.id === current) + 1) % RULES.length].id);
    }, CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [reduced, paused]);

  const rule = RULES.find((item) => item.id === active) ?? RULES[0];
  const index = RULES.indexOf(rule);

  return (
    <header className="grid items-center gap-10 pt-2 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 space-y-6">
        <p className="dos-rise font-mono text-xs uppercase tracking-[0.2em] text-primary">Empezar · la primera página</p>
        <h1 className="dos-rise font-heading text-[clamp(2.6rem,1.6rem+3vw,4.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-text-primary" style={{ "--i": 1 } as React.CSSProperties}>
          Seis reglas.
          <br />
          <span className="text-primary">Una pantalla.</span>
        </h1>
        <p className="dos-rise max-w-md text-base text-text-secondary" style={{ "--i": 2 } as React.CSSProperties}>
          Si una pantalla las cumple, se ve y se comporta como el resto del producto. La IA lee las mismas.
        </p>
        <div className="min-h-[5rem] border-l-2 border-primary pl-4" aria-live="polite">
          <p className="flex items-center gap-2 font-mono text-xs text-primary">
            Regla {index + 1} de {RULES.length}
          </p>
          <p className="mt-1 flex items-center gap-2 text-lg font-semibold text-text-primary">
            <ThemaIcon name={rule.icon} size="sm" tone="primary" />
            {rule.title}
          </p>
          <p className="mt-1 max-w-md text-sm text-text-secondary">{rule.text}</p>
        </div>
      </div>
      <div className="dos-rise space-y-3 " style={{ "--i": 2 } as React.CSSProperties}>
        <div onMouseLeave={() => setPaused(false)}>
          <LayeredCard
            active={active}
            apart={apart}
            onPick={(id) => {
              setPaused(true);
              setActive(id);
            }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={() => setApart((value) => !value)}>
            <ThemaIcon name="layers" size="sm" /> {apart ? "Armar" : "Despiezar"}
          </Button>
          {actions}
        </div>
      </div>
    </header>
  );
}
