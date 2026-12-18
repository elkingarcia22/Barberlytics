import type * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Una pila de láminas en isométrico: cada capa es una lámina con su icono, su nombre y dónde vive.
 * La de abajo es la primera. La capa activa se levanta y se pinta del primario; las demás se
 * apagan. Armada (`assembled`), las láminas bajan juntas y arriba queda `result`.
 */

export interface StackLayer {
  id: string;
  icon: IconName;
  title: string;
  where: string;
}

const GAP = 60;
const LIFT = 14;
const ISO = "rotateX(60deg) rotateZ(-30deg)";

export function GuideStack({
  layers,
  active,
  onActive,
  assembled = false,
  result,
}: {
  layers: readonly StackLayer[];
  active: string | null;
  onActive?: (id: string) => void;
  assembled?: boolean;
  result?: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const height = (layers.length - 1) * GAP;
  return (
    <div className="relative flex h-[500px] items-center justify-center overflow-hidden rounded-[2rem] border border-border/60 bg-surface [perspective:1800px] max-sm:h-[440px]">
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,hsl(var(--primary)/0.14),transparent_60%)]" />
      <div
        className="relative h-[130px] w-[220px] [transform-style:preserve-3d] transition-transform duration-700 ease-out-expo sm:h-[160px] sm:w-[310px]"
        style={{ transform: assembled ? "scale(1.15)" : `translateY(${height * 0.42}px) ${ISO}` }}
      >
        {layers.map((layer, index) => {
          const isActive = active === layer.id;
          const z = assembled ? index * 3 : index * GAP + (isActive ? LIFT : 0);
          const isTop = index === layers.length - 1;
          return (
            <button
              key={layer.id}
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => onActive?.(layer.id)}
              className={cn(
                "absolute inset-0 flex items-center gap-3 rounded-2xl border px-4 text-left transition-[transform,opacity,background-color,border-color] duration-700 ease-out-expo",
                reduced && "transition-none",
                isActive && !assembled ? "border-primary shadow-glow-brand" : "border-border-strong",
                assembled && !isTop && "opacity-0"
              )}
              style={{ backgroundColor: "hsl(var(--muted))", backgroundImage: isActive && !assembled ? "linear-gradient(hsl(var(--primary) / 0.22), hsl(var(--primary) / 0.22))" : undefined, transform: `translateZ(${z}px)`, transitionDelay: reduced ? "0ms" : `${(assembled ? layers.length - index : index) * 40}ms` }}
            >
              {assembled && isTop && result ? (
                result
              ) : (
                <span className={cn("flex min-w-0 items-center gap-3 transition-opacity duration-500", active && !isActive && "opacity-70")}>
                  <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", isActive ? "bg-primary text-primary-foreground" : "bg-primary/15 text-primary")}>
                    <ThemaIcon name={layer.icon} size="sm" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-base font-semibold text-text-primary">
                      {index + 1}. {layer.title}
                    </span>
                    <span className="block truncate font-mono text-xs text-text-secondary">{layer.where}</span>
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
