import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * Piezas comunes a las fichas de atmósfera: el plano de fondo de cada muestra, los números de la
 * anatomía, el bucle que vuelve a montar una animación de una sola vez y el historial.
 */

/** El plano sobre el que vive el fondo en una tarjeta de Tipos: solo el color de la app, sin marco propio. */
export function Swatch({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("relative isolate h-[118px] w-[210px] overflow-hidden rounded-xl bg-background", className)}>{children}</div>;
}

/** El número de una parte en la anatomía. Decorativo: la lista de al lado dice lo mismo en texto. */
export function Pin({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={cn("absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-premium", className)}>
      {n}
    </span>
  );
}

/**
 * Una clave que cambia cada `ms` para volver a montar una animación que corre una sola vez
 * (entrada, corte, ráfaga). Con «reducir movimiento» no cambia: la pieza se queda en su final.
 */
export function useReplayKey(ms: number): number {
  const reduced = useReducedMotion();
  const [key, setKey] = React.useState(0);
  React.useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setKey((value) => value + 1), ms);
    return () => window.clearInterval(timer);
  }, [ms, reduced]);
  return key;
}

/** Vuelve a montar a sus hijos cada `ms`. */
export function Replay({ ms, children }: { ms: number; children: React.ReactNode }) {
  const key = useReplayKey(ms);
  return <React.Fragment key={key}>{children}</React.Fragment>;
}

export const MOLDE_ENTRY = {
  date: "17 dic 2026",
  title: "Ficha con el molde de Botón",
  body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad.",
} as const;

/** La puesta al día con lo que se hizo en Barberlytics › Movimiento. */
export function fromMovement(title: string, body: string) {
  return { date: "18 dic 2026", title, body } as const;
}

/** El nacimiento de las piezas que llegaron con la capa de atmósfera portada de la landing. */
export function bornWithAtmosphere(name: string, body: string) {
  return { date: "23 sep 2026", title: `Nace ${name}`, body } as const;
}
