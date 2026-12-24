import * as React from "react";
import { cn } from "@/lib/utils";
import { useInsideFit } from "../../../components/fitContext";
import { useGrownHeight } from "../../../components/useGrownHeight";

/**
 * Piezas compartidas por las fichas de IA, comentarios y feedback: el número de una parte en la
 * anatomía y la entrada de historial del molde.
 */

/** El número de una parte: se pega encima de la pieza (el padre va `relative`). */
export function Pin({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card", className)}>
      {n}
    </span>
  );
}

/** La pieza con sus números encima, cada uno en su sitio (clases de posición: `-top-3 left-2`…). */
export function Pinned({ pins, children, className }: { pins: readonly string[]; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {pins.map((at, index) => (
        <Pin key={`${index}-${at}`} n={index + 1} className={at} />
      ))}
    </div>
  );
}

/** Una fila de piezas con su rótulo debajo: para comparar tipos o estados en una sola tarjeta. */
export function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      {children}
      <span className="font-mono text-[11px] text-text-muted">{label}</span>
    </div>
  );
}

export const MOLD_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;

export const SCENE_CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";

/**
 * Una pieza grande en miniatura: se pinta a su tamaño real y se reduce con `scale`. Las tarjetas
 * de Tipos miden 150 px de alto y los Estados caben en 384 px: un panel o una pantalla entera
 * solo se lee ahí reducida.
 */
export function Thumb({ width, height, scale, children }: { width: number; height: number; scale: number; children: React.ReactNode }) {
  // Dentro de una caja que ya encoge (Tipos, Casos), a tamaño real: la caja la ajusta una sola vez.
  const fitted = useInsideFit();
  const [frame, grownHeight] = useGrownHeight<HTMLDivElement>(height);
  if (fitted) {
    return (
      <div ref={frame} className="relative flex shrink-0 overflow-hidden" style={{ width, height: grownHeight }}>
        {children}
      </div>
    );
  }
  return (
    <div className="relative shrink-0 overflow-hidden" style={{ width: width * scale, height: grownHeight * scale }}>
      <div ref={frame} className="absolute left-0 top-0 flex" style={{ width, height: grownHeight, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}
