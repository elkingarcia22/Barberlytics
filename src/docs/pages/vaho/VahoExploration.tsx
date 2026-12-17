import * as React from "react";
import { cn } from "@/lib/utils";
import { VahoMark } from "./VahoMark";
import { VAHO_MARKS, type VahoMarkId } from "./vahoMarks";

/**
 * Cómo se llegó al logo de Vaho: las siete rondas de propuestas, de la más reciente a la primera.
 * La elegida (la V con voluta) va marcada. Se guarda como historia de la marca.
 */

const ROUND_LABEL = { 1: "Primera ronda", 2: "Segunda ronda", 3: "La retícula que se evapora", 4: "Capas que se evaporan", 5: "Tres capas", 6: "Nodos", 7: "La V que se evapora" } as const;

type Round = keyof typeof ROUND_LABEL;

const ROUNDS: ReadonlyArray<{ round: Round; lead: string }> = [
  { round: 7, lead: "La inicial de Vaho en cinco versiones. De aquí salió la marca: la V con voluta." },
  { round: 6, lead: "Los nodos solos, sin humo. El árbol fue finalista." },
  { round: 5, lead: "La pila simplificada: capa firme, con opacidad y solo línea." },
  { round: 4, lead: "Capas que se evaporan una tras otra." },
  { round: 3, lead: "La retícula que se evapora, con cristal, píxeles, 3D, monolínea y empañado." },
  { round: 2, lead: "Vapor y piezas de sistema, en versión simple." },
  { round: 1, lead: "Solo vapor, sin nada de sistema." },
];

const CHOSEN: VahoMarkId = "uve-voluta";

function Proposals({ round, selected, onSelect }: { round: Round; selected: VahoMarkId; onSelect: (id: VahoMarkId) => void }) {
  return (
    <div role="radiogroup" aria-label={ROUND_LABEL[round]} className={cn("grid gap-4 sm:grid-cols-2", round === 1 ? "xl:grid-cols-4" : "xl:grid-cols-3")}>
      {VAHO_MARKS.filter((mark) => mark.round === round).map((mark, index) => {
        const active = mark.id === selected;
        return (
          <button
            key={mark.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(mark.id)}
            className={cn(
              "group flex flex-col overflow-hidden rounded-3xl border text-left transition-[transform,border-color] duration-fast ease-out-expo hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hover:translate-y-0",
              active ? "border-primary" : "border-border/60 hover:border-primary/40"
            )}
          >
            <span className={cn("relative flex items-center justify-center bg-[radial-gradient(ellipse_at_bottom,hsl(var(--primary)/0.16),transparent_65%)]", round >= 3 ? "h-56" : "h-44")}>
              <span className="absolute left-4 top-3 font-mono text-xs text-text-muted">0{index + 1}</span>
              <VahoMark variant={mark.id} size={round >= 6 ? 112 : round >= 3 ? 128 : 88} animated />
            </span>
            <span className={cn("flex flex-1 flex-col gap-1 border-t p-4", active ? "border-primary/40 bg-primary/10" : "border-border/60 bg-card")}>
              <span className="flex items-center justify-between gap-2 font-semibold text-text-primary">
                {mark.name}
                {mark.id === CHOSEN ? (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">La elegida</span>
                ) : (
                  <span className={cn("size-2 rounded-full", active ? "bg-primary" : "bg-border")} />
                )}
              </span>
              <span className="text-sm text-text-secondary">{mark.idea}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}


/** Todas las rondas, una debajo de otra. Tocar una propuesta solo la resalta. */
export function VahoExploration() {
  const [selected, setSelected] = React.useState<VahoMarkId>(CHOSEN);
  return (
    <div className="flex flex-col gap-12">
      {ROUNDS.map(({ round, lead }) => (
        <section key={round} aria-labelledby={`ronda-${round}`} className="flex flex-col gap-4">
          <div>
            <h3 id={`ronda-${round}`} className="font-heading text-xl font-semibold text-text-primary">
              {round}. {ROUND_LABEL[round]}
            </h3>
            <p className="text-sm text-text-secondary">{lead}</p>
          </div>
          <Proposals round={round} selected={selected} onSelect={setSelected} />
        </section>
      ))}
    </div>
  );
}
