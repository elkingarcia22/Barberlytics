import * as React from "react";
import { cn } from "@/lib/utils";
import { useInsideFit } from "../../../components/fitContext";

/**
 * Piezas comunes de las fichas de fecha, agenda y carga (molde de Botón). Todo sale de fechas
 * fijas: la doc no cambia de un día para otro.
 */

/** Viernes 25 de septiembre de 2026, 11:20: el «hoy» de la doc de fechas y de agenda. */
export const REF_DAY = new Date(2026, 8, 25);
export const REF_NOW = new Date(2026, 8, 25, 11, 20);
export const on = (month: number, day: number, hour = 0, minute = 0) => new Date(2026, month, day, hour, minute);

export const CARD = "w-full max-w-sm rounded-3xl border border-border/60 bg-surface p-5 shadow-premium";

/**
 * Una pieza grande (calendario, rejilla, panel) en miniatura para las tarjetas de Tipos y Estados:
 * se pinta a su ancho real y se encoge con transform, así no se rompe su maquetación.
 */
export function Mini({ width, scale, children, className }: { width: number; scale: number; children: React.ReactNode; className?: string }) {
  // Dentro de una caja que ya encoge (Tipos, Casos), a tamaño real: la caja la ajusta una sola vez.
  const fitted = useInsideFit();
  return (
    <div className={cn("pointer-events-none shrink-0 origin-center", className)} style={{ width, transform: fitted ? undefined : `scale(${scale})` }}>
      {children}
    </div>
  );
}

/**
 * Lo mismo que Mini pero para el comparador de «Haz y evita»: encoge con zoom, así la caja que
 * ocupa también se encoge y la pieza no deja huecos alrededor.
 */
export function Zoomed({ width, scale, children }: { width: number; scale: number; children: React.ReactNode }) {
  return (
    <div data-piece-zoom={scale} className="pointer-events-none shrink-0" style={{ width, zoom: scale }}>
      {children}
    </div>
  );
}

/** El número de una parte en la anatomía. */
export function Pin({ n, className }: { n: number; className: string }) {
  return (
    <span aria-hidden className={cn("absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card", className)}>
      {n}
    </span>
  );
}

/** La pieza con sus números alrededor; `pins` dice dónde va cada uno. */
export function Pinned({ pins, children, className }: { pins: { n: number; at: string }[]; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {pins.map((pin) => (
        <Pin key={pin.n} n={pin.n} className={pin.at} />
      ))}
    </div>
  );
}

export const MOLD_HISTORY = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;
