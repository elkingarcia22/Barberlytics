import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { RULES, ruleAnchor } from "./rules";

/**
 * La portada: una pantalla de la barbería con las seis reglas clavadas encima, cada una donde se
 * cumple. Las chinchetas se encienden solas por turnos hasta que alguien toca una; tocar la regla
 * lleva a su capítulo.
 */

const CYCLE_MS = 2600;

/** Dónde se clava cada regla sobre la pantalla (en % del marco). */
const PINS: Record<string, string> = {
  iconos: "left-0 top-[16%]",
  sistema: "left-full top-[16%]",
  color: "left-0 top-[44%]",
  ia: "left-full top-[44%]",
  piezas: "left-full top-[66%]",
  validacion: "left-0 top-[86%]",
};

/** Qué parte de la pantalla ilumina cada regla. */
function zone(active: string, id: string) {
  return cn("rounded-xl transition-[box-shadow,opacity] duration-300", active === id ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "");
}

function Screen({ active }: { active: string }) {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="rounded-[1.75rem] border border-border/60 bg-surface p-6 shadow-premium sm:p-8">
        <div className="flex items-start justify-between gap-3">
          <div className={cn("flex items-center gap-3 p-1", zone(active, "iconos"))}>
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <ThemaIcon name="scissors" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-text-primary">Andrés Gómez</span>
              <span className="block text-xs text-text-muted">Corte clásico · 10:30</span>
            </span>
          </div>
          <span className={cn("p-1", zone(active, "sistema"))}>
            <Badge variant="positive">Confirmada</Badge>
          </span>
        </div>
        <div className="mt-5 flex items-end justify-between gap-3">
          <span className={cn("p-1", zone(active, "color"))}>
            <span className="block text-xs text-text-muted">Total</span>
            <span className="block font-heading text-3xl font-bold text-primary">$30.000</span>
          </span>
          <span className={cn("flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary", zone(active, "ia"))}>
            <ThemaIcon name="sparkles" size="xs" /> Ofrécele barba
          </span>
        </div>
        <div className={cn("mt-5 p-1", zone(active, "piezas"))}>
          <Button className="w-full">Cobrar $30.000</Button>
        </div>
        <div className={cn("mt-4 flex items-center gap-2 bg-surface-subtle px-3 py-2 font-mono text-[11px] text-text-secondary", zone(active, "validacion"))}>
          <ThemaIcon name="check" size="xs" tone="positive" /> npm run check · sin problemas
        </div>
      </div>
      {RULES.map((rule, i) => (
        <a
          key={rule.id}
          href={`#${ruleAnchor(rule.id)}`}
          onClick={(event) => {
            event.preventDefault();
            document.getElementById(ruleAnchor(rule.id))?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          aria-label={`Regla ${i + 1}: ${rule.title}`}
          className={cn(
            "absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            PINS[rule.id],
            active === rule.id ? "scale-125 border-primary bg-primary text-primary-foreground shadow-glow-brand" : "border-primary/50 bg-background text-primary"
          )}
        >
          {i + 1}
        </a>
      ))}
    </div>
  );
}

export function RulesHero({ actions }: { actions: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [active, setActive] = React.useState(RULES[0].id);
  const [paused, setPaused] = React.useState(false);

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
    <header className="grid items-center gap-10 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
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
      <div className="dos-rise px-4" style={{ "--i": 2 } as React.CSSProperties}>
        <Screen active={active} />
      </div>
    </header>
  );
}
