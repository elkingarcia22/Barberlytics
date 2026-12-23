import * as React from "react";
import { cn } from "@/lib/utils";
import { useInsideFit } from "../../../components/fitContext";
import { useGrownHeight } from "../../../components/useGrownHeight";

/**
 * Piezas comunes a las fichas del grupo «layout»: la miniatura que encoge un componente real (los marcos
 * miden cientos de píxeles y la tarjeta de un tipo, 150) y el número de una parte en la anatomía.
 */

/** Pinta el componente a su tamaño real y lo encoge con `transform`; la caja de fuera ocupa lo encogido. */
export function Miniature({ width, height, scale, children, className }: { width: number; height: number; scale: number; children: React.ReactNode; className?: string }) {
  // Dentro de una caja que ya encoge (Tipos, Casos), a tamaño real: la caja la ajusta una sola vez.
  const fitted = useInsideFit();
  const [frame, grownHeight] = useGrownHeight<HTMLDivElement>(height);
  if (fitted) {
    return (
      <div ref={frame} className={cn("relative shrink-0 overflow-hidden", className)} style={{ width, height: grownHeight }}>
        {children}
      </div>
    );
  }
  return (
    <div className={cn("relative shrink-0 overflow-hidden", className)} style={{ width: width * scale, height: grownHeight * scale }}>
      <div ref={frame} className="absolute left-0 top-0 origin-top-left" style={{ width, height: grownHeight, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

/** El número de una parte, encima de la pieza. `style` dice dónde: `left`/`top` en porcentaje. */
export function Pin({ n, style }: { n: number; style: React.CSSProperties }) {
  return (
    <span aria-hidden className="pointer-events-none absolute z-raised flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card ring-2 ring-background" style={style}>
      {n}
    </span>
  );
}

/** Una pieza con sus números encima. */
export function Pinned({ pins, children, className }: { pins: readonly React.CSSProperties[]; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {pins.map((style, index) => (
        <Pin key={index} n={index + 1} style={style} />
      ))}
    </div>
  );
}

/** El historial común: la ficha con el molde de Botón. */
export const MOLD_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;
