import type * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Capas que vienen hacia el frente: láminas de pie, la primera al fondo y la última delante. Cada una asoma su cabecera, así que se leen todas a la vez. La activa se pinta del
 * primario y se separa de las que tiene delante. Armada (`assembled`), se juntan de cara y delante
 * queda `result`.
 */

export interface DeckLayer {
  id: string;
  icon: IconName;
  title: string;
  where: string;
}

interface GuideDeckProps {
  layers: readonly DeckLayer[];
  active: string | null;
  onActive?: (id: string) => void;
  assembled?: boolean;
  result?: React.ReactNode;
  view?: keyof typeof VIEWS;
}

/**
 * Desde dónde se mira la pila. `front`: casi de frente, las láminas avanzan hacia la izquierda.
 * `file`: desde arriba y el otro lado, como un fichero abierto que avanza hacia la derecha.
 * `step` es cuánto baja y cuánto se acerca cada lámina; `--deck-open`, lo que se separan por delante de la activa.
 */
const VIEWS = {
  front: {
    transform: "translateY(-18px) rotateX(-10deg) rotateY(-24deg)",
    step: "[--deck-y:38px] [--deck-z:44px] [--deck-open:8px] sm:[--deck-y:43px] sm:[--deck-z:70px] sm:[--deck-open:12px]",
  },
  file: {
    transform: "translate(-10px, -12px) scale(0.92) rotateX(-22deg) rotateY(36deg)",
    step: "[--deck-y:32px] [--deck-z:34px] [--deck-open:8px] sm:[--deck-y:28px] sm:[--deck-z:60px] sm:[--deck-open:12px]",
  },
} as const;

const ASSEMBLED_Z = 3;
const STAGGER_MS = 40;

export function GuideDeck({ layers, active, onActive, assembled = false, result, view = "front" }: GuideDeckProps) {
  const reduced = useReducedMotion();
  const activeIndex = layers.findIndex((layer) => layer.id === active);
  const middle = (layers.length - 1) / 2;

  const placeOf = (index: number): string => {
    if (assembled) return `translateZ(${index * ASSEMBLED_Z}px)`;
    const open = activeIndex < 0 ? "" : ` ${index > activeIndex ? "+" : "-"} var(--deck-open)`;
    return `translate3d(0, calc(${index - middle} * var(--deck-y)${open}), calc(${index - middle} * var(--deck-z)${open}))`;
  };

  return (
    <div className={cn("relative flex h-[500px] items-center justify-center overflow-hidden rounded-[2rem] border border-border/60 bg-surface [perspective:1400px] max-sm:h-[440px]", VIEWS[view].step)}>
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_40%_70%,hsl(var(--primary)/0.14),transparent_60%)]" />
      <div
        className={cn("relative h-[136px] w-[220px] [transform-style:preserve-3d] transition-transform duration-700 ease-out-expo sm:h-[144px] sm:w-[320px]", reduced && "transition-none")}
        style={{ transform: assembled ? "scale(1.15)" : VIEWS[view].transform }}
      >
        {layers.map((layer, index) => {
          const isActive = index === activeIndex && !assembled;
          const isFront = index === layers.length - 1;
          return (
            <button
              key={layer.id}
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => onActive?.(layer.id)}
              className={cn(
                "absolute inset-0 flex flex-col rounded-2xl border px-3 text-left shadow-lg transition-[transform,opacity,background-color,border-color] duration-700 ease-out-expo sm:px-4",
                reduced && "transition-none",
                isActive ? "border-primary shadow-glow-brand" : "border-border-strong",
                assembled && !isFront && "opacity-0",
                assembled && "justify-center"
              )}
              style={{
                backgroundColor: "hsl(var(--muted))",
                backgroundImage: isActive ? "linear-gradient(hsl(var(--primary) / 0.22), hsl(var(--primary) / 0.22))" : undefined,
                transform: placeOf(index),
                transitionDelay: reduced || !assembled ? "0ms" : `${(layers.length - index) * STAGGER_MS}ms`,
              }}
            >
              {assembled && isFront && result ? result : <SheetFace layer={layer} number={index + 1} isActive={isActive} isDimmed={activeIndex >= 0 && !isActive} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SheetFaceProps {
  layer: DeckLayer;
  number: number;
  isActive: boolean;
  isDimmed: boolean;
}

/** La cabecera que asoma y, debajo, la silueta de una pantalla. */
function SheetFace({ layer, number, isActive, isDimmed }: SheetFaceProps) {
  return (
    <span className={cn("flex w-full flex-col transition-opacity duration-500", isDimmed && "opacity-75")}>
      <span className="flex h-11 min-w-0 items-center gap-2.5">
        <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-lg", isActive ? "bg-primary text-primary-foreground" : "bg-primary/15 text-primary")}>
          <ThemaIcon name={layer.icon} size="xs" className="text-current" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold leading-tight text-text-primary">
            {number}. {layer.title}
          </span>
          <span className="block truncate font-mono text-[11px] leading-tight text-text-secondary">{layer.where}</span>
        </span>
      </span>
      <span className="mt-2 flex flex-col gap-2">
        {["w-full", "w-4/5", "w-3/5"].map((width) => (
          <span key={width} className={cn("h-2 rounded-full", width, isActive ? "bg-primary/25" : "bg-border")} />
        ))}
      </span>
    </span>
  );
}
