import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { DeckLayer } from "./GuideDeck";

/**
 * Una pila de láminas acostadas, vista desde arriba: la primera es la de abajo y las demás suben sobre ella. La activa
 * se levanta y se pinta del primario; las otras se apagan. Para capas que vienen hacia el frente, `GuideDeck`.
 */

const GAP = 60;
const LIFT = 14;
const STAGGER_MS = 40;
const ISO = "rotateX(60deg) rotateZ(-30deg)";
/** Cuánto baja la pila para quedar centrada: crece hacia arriba desde la primera lámina. */
const CENTER_SHIFT = 0.42;

interface GuideStackProps {
  layers: readonly DeckLayer[];
  active: string | null;
  onActive?: (id: string) => void;
}

export function GuideStack({ layers, active, onActive }: GuideStackProps) {
  const reduced = useReducedMotion();
  const height = (layers.length - 1) * GAP;
  return (
    <div className="relative flex h-[500px] items-center justify-center overflow-hidden rounded-[2rem] border border-border/60 bg-surface [perspective:1800px] max-sm:h-[440px]">
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,hsl(var(--primary)/0.14),transparent_60%)]" />
      <div className="relative h-[130px] w-[220px] [transform-style:preserve-3d] sm:h-[160px] sm:w-[310px]" style={{ transform: `translateY(${height * CENTER_SHIFT}px) ${ISO}` }}>
        {layers.map((layer, index) => {
          const isActive = active === layer.id;
          return (
            // El nombre va en el borde de delante: es lo que asoma bajo la lámina de encima.
            <button
              key={layer.id}
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => onActive?.(layer.id)}
              className={cn(
                "absolute inset-0 flex items-end gap-3 rounded-2xl border px-4 pb-3 text-left transition-[transform,background-color,border-color] duration-700 ease-out-expo",
                reduced && "transition-none",
                isActive ? "border-primary shadow-glow-brand" : "border-border-strong"
              )}
              style={{
                backgroundColor: "hsl(var(--muted))",
                backgroundImage: isActive ? "linear-gradient(hsl(var(--primary) / 0.22), hsl(var(--primary) / 0.22))" : undefined,
                transform: `translateZ(${index * GAP + (isActive ? LIFT : 0)}px)`,
                transitionDelay: reduced ? "0ms" : `${index * STAGGER_MS}ms`,
              }}
            >
              <span className={cn("flex min-w-0 items-center gap-3 transition-opacity duration-500", active && !isActive && "opacity-70")}>
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", isActive ? "bg-primary text-primary-foreground" : "bg-primary/15 text-primary")}>
                  <ThemaIcon name={layer.icon} size="sm" className="text-current" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold text-text-primary">
                    {index + 1}. {layer.title}
                  </span>
                  <span className="block truncate font-mono text-xs text-text-secondary">{layer.where}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
