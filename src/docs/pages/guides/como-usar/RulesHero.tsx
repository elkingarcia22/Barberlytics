import * as React from "react";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { RULES, ruleAnchor } from "./rules";

/**
 * La portada: el ticket de entrega de una pantalla. Sale de la impresora línea por línea, una por
 * regla, cierra con el total 6/6 y le cae el sello de aprobada. Pasar por una línea lee su regla;
 * tocarla lleva a su franja. «Imprimir de nuevo» repite la entrega.
 */

const LINE_MS = 420;
const STAMP_DELAY_MS = 380;

/** Borde de abajo en dientes de sierra, como un ticket arrancado. Solo máscara: no pinta color. */
const TORN_EDGE: React.CSSProperties = {
  WebkitMask: "conic-gradient(from -45deg at bottom, transparent, black 1deg 89deg, transparent 90deg) 50% / 18px 100%",
  mask: "conic-gradient(from -45deg at bottom, transparent, black 1deg 89deg, transparent 90deg) 50% / 18px 100%",
};

/** Imprime las líneas por turnos. Para repetir, quien lo usa remonta el ticket con otra key. */
function usePrinting(reduced: boolean) {
  const [printed, setPrinted] = React.useState(reduced ? RULES.length : 0);
  const [stamped, setStamped] = React.useState(reduced);

  React.useEffect(() => {
    if (reduced) return;
    const timers = RULES.map((_, i) => window.setTimeout(() => setPrinted(i + 1), 500 + i * LINE_MS));
    timers.push(window.setTimeout(() => setStamped(true), 500 + RULES.length * LINE_MS + STAMP_DELAY_MS));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [reduced]);

  return { printed: reduced ? RULES.length : printed, stamped: reduced || stamped };
}

function TicketLine({ index, active, printed, onPick }: { index: number; active: boolean; printed: boolean; onPick: () => void }) {
  const rule = RULES[index];
  return (
    <li>
      <button
        type="button"
        onMouseEnter={onPick}
        onFocus={onPick}
        onClick={() => document.getElementById(ruleAnchor(rule.id))?.scrollIntoView({ behavior: "smooth", block: "start" })}
        aria-label={`Regla ${index + 1}: ${rule.title}`}
        className={cn(
          "group flex w-full items-baseline gap-3 rounded-md px-2 py-1.5 text-left font-mono text-[13px] transition-[opacity,transform,background-color] duration-300 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
          printed ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0",
          active && "bg-primary/10"
        )}
      >
        <span className={cn("tabular-nums", active ? "text-primary" : "text-text-muted")}>0{index + 1}</span>
        <span className={cn("shrink-0 font-sans text-sm font-medium", active ? "text-text-primary" : "text-text-secondary")}>{rule.title}</span>
        <span aria-hidden className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-border-strong" />
        <span className={cn("flex size-4 items-center justify-center transition-transform duration-300", printed ? "scale-100" : "scale-0")}>
          <ThemaIcon name="check" size="xs" tone="primary" />
        </span>
      </button>
    </li>
  );
}

function Ticket({ reduced, active, onPick }: { reduced: boolean; active: string; onPick: (id: string) => void }) {
  const { printed, stamped } = usePrinting(reduced);
  const rule = RULES.find((item) => item.id === active) ?? RULES[0];
  return (
    <div className="relative mx-auto w-full max-w-[400px]">
      {/* La ranura de la impresora: el ticket sale de ahí. */}
      <div aria-hidden className="relative z-raised mx-auto h-3 w-[calc(100%+1.5rem)] -translate-x-3 rounded-full shadow-inner" style={{ background: "hsl(var(--muted))" }} />
      <div className="-mt-1.5 rotate-[-1.2deg] drop-shadow-xl">
        <div className="px-6 pb-9 pt-7" style={{ ...TORN_EDGE, background: "hsl(var(--popover))" }}>
          <header className="space-y-1 text-center font-mono">
            <p className="text-[11px] uppercase tracking-[0.3em] text-text-muted">Vaho · Barberlytics</p>
            <p className="font-heading text-xl font-bold tracking-tight text-text-primary">Ticket de entrega</p>
            <p className="text-[11px] text-text-muted">Pantalla nueva · antes de subir a main</p>
          </header>
          <div aria-hidden className="my-4 border-t border-dashed border-border-strong" />
          <ol className="space-y-0.5">
            {RULES.map((item, i) => (
              <TicketLine key={item.id} index={i} printed={i < printed} active={item.id === active} onPick={() => onPick(item.id)} />
            ))}
          </ol>
          <div aria-hidden className="my-4 border-t border-dashed border-border-strong" />
          <div className="flex items-center justify-between px-2 font-mono">
            <div className="flex items-baseline gap-3">
              <span className="text-xs uppercase tracking-[0.2em] text-text-muted">Total</span>
              <span className="text-2xl font-bold tabular-nums text-text-primary">
                {printed}
                <span className="text-text-muted">/{RULES.length}</span>
              </span>
            </div>
            {/* El sello: cae cuando están las seis. */}
            <span
              aria-hidden={!stamped}
              className={cn(
                "rotate-[-10deg] rounded-md border-[3px] border-primary px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.25em] text-primary transition-[opacity,transform] duration-300 ease-out-expo motion-reduce:transition-none",
                stamped ? "scale-100 opacity-90" : "scale-150 opacity-0"
              )}
            >
              Aprobada
            </span>
          </div>
          <p className="mt-3 min-h-[2.75rem] px-2 text-xs leading-relaxed text-text-secondary" aria-live="polite">
            {rule.text}
          </p>
        </div>
      </div>
    </div>
  );
}

export function RulesHero({ actions }: { actions: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [run, setRun] = React.useState(0);
  const [active, setActive] = React.useState(RULES[0].id);

  return (
    <header className="grid items-center gap-12 pt-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="min-w-0 space-y-6">
        <p className="dos-rise font-mono text-xs uppercase tracking-[0.2em] text-primary">Empezar · la primera página</p>
        <h1 className="dos-rise font-heading text-[clamp(2.6rem,1.6rem+3vw,4.25rem)] font-bold leading-[0.95] tracking-[-0.04em] text-text-primary" style={{ "--i": 1 } as React.CSSProperties}>
          Seis reglas.
          <br />
          <span className="text-primary">Una pantalla.</span>
        </h1>
        <p className="dos-rise max-w-md text-base text-text-secondary" style={{ "--i": 2 } as React.CSSProperties}>
          Cada pantalla sale con su ticket. Si las seis líneas tienen su marca, se ve y se comporta como el resto del producto. La IA revisa las mismas.
        </p>
      </div>
      <div className="dos-rise space-y-6" style={{ "--i": 2 } as React.CSSProperties}>
        <Ticket key={run} reduced={reduced} active={active} onPick={setActive} />
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={() => setRun((value) => value + 1)} disabled={reduced}>
            <ThemaIcon name="refresh" size="sm" /> Imprimir de nuevo
          </Button>
          {actions}
        </div>
      </div>
    </header>
  );
}
