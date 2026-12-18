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

function LayeredCard({ active, apart }: { active: string; apart: boolean }) {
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
              <span
                className={cn(
                  "absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-500",
                  apart ? "opacity-100" : "translate-y-1 opacity-0",
                  isActive ? "bg-primary text-primary-foreground" : "bg-surface-muted text-text-secondary"
                )}
              >
                <span className="font-mono">0{i + 1}</span> {rule.title}
              </span>
              <span className={cn("block rounded-xl transition-shadow duration-300", isActive && "ring-2 ring-primary ring-offset-2 ring-offset-background")}>{part.node}</span>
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
        <ol
          className="dos-rise grid grid-cols-6 gap-1.5"
          style={{ "--i": 3 } as React.CSSProperties}
          onMouseLeave={() => setPaused(false)}
        >
          {RULES.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onMouseEnter={() => {
                  setPaused(true);
                  setActive(item.id);
                  setApart(true);
                }}
                onFocus={() => {
                  setPaused(true);
                  setActive(item.id);
                }}
                onClick={() => document.getElementById(ruleAnchor(item.id))?.scrollIntoView({ behavior: "smooth", block: "start" })}
                aria-label={`Regla ${i + 1}: ${item.title}`}
                className="group flex w-full flex-col gap-1.5 focus-visible:outline-none"
              >
                <span className="h-1 w-full overflow-hidden rounded-full bg-border/60">
                  <span className={cn("block h-full rounded-full bg-primary transition-[width] ease-linear", item.id === active ? "w-full" : "w-0")} style={{ transitionDuration: item.id === active && !paused && !reduced ? `${CYCLE_MS}ms` : "0ms" }} />
                </span>
                <span className={cn("font-mono text-xs transition-colors group-focus-visible:text-primary", item.id === active ? "text-primary" : "text-text-muted")}>0{i + 1}</span>
              </button>
            </li>
          ))}
        </ol>
        <div key={rule.id} className="dos-rise min-h-[4.5rem]">
          <p className="flex items-center gap-2 text-lg font-semibold text-text-primary">
            <ThemaIcon name={rule.icon} size="sm" tone="primary" />
            {index + 1}. {rule.title}
          </p>
          <p className="mt-1 text-sm text-text-secondary">{rule.text}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      </div>
      <div className="dos-rise space-y-3 " style={{ "--i": 2 } as React.CSSProperties}>
        <LayeredCard active={active} apart={apart} />
        <div className="flex justify-center">
          <Button size="sm" variant="outline" onClick={() => setApart((value) => !value)}>
            <ThemaIcon name="layers" size="sm" /> {apart ? "Armar la tarjeta" : "Despiezar"}
          </Button>
        </div>
      </div>
    </header>
  );
}
