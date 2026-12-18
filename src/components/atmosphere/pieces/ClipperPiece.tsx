import * as React from "react";
import { cn } from "@/lib/utils";
import type { PieceProps } from "./pieceProps";

/**
 * La máquina, de perfil y acostada: la cuchilla mira a la derecha, que es hacia donde corta.
 * Cuerpo con el gradiente de marca, peine metálico con los colores del tema.
 */
export function ClipperPiece({ still }: PieceProps) {
  const id = React.useId().replace(/:/g, "");
  return (
    // El dibujo va de pie (cuchilla arriba) y se gira un cuarto: queda acostado con la cuchilla a la derecha.
    <div className={cn("relative h-[92px] w-[170px]", !still && "piece-buzz")}>
      <svg width="92" height="170" viewBox="0 0 92 170" className="absolute left-[39px] top-[-39px] rotate-90">
        <defs>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--color-brand-gradient-from)" }} />
            <stop offset="55%" style={{ stopColor: "var(--color-brand-gradient-via)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-brand-gradient-to)" }} />
          </linearGradient>
          <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "hsl(var(--muted-foreground))" }} />
            <stop offset="50%" style={{ stopColor: "hsl(var(--background))" }} />
            <stop offset="100%" style={{ stopColor: "hsl(var(--muted-foreground))" }} />
          </linearGradient>
        </defs>
        {/* El cable. */}
        <path d="M46 168 C 46 150, 40 146, 46 132" fill="none" stroke="hsl(var(--foreground) / 0.5)" strokeWidth="3" strokeLinecap="round" />
        {/* El cuerpo. */}
        <path d="M18 40 Q 16 24 30 22 L 62 22 Q 76 24 74 40 L 70 120 Q 68 134 46 134 Q 24 134 22 120 Z" fill={`url(#${id}-body)`} />
        <path d="M30 34 L 34 112" stroke="hsl(var(--background) / 0.35)" strokeWidth="4" strokeLinecap="round" />
        {/* El interruptor. */}
        <rect x="38" y="62" width="16" height="28" rx="8" fill="hsl(var(--background) / 0.85)" />
        <rect x="42" y="66" width="8" height="10" rx="4" fill="hsl(var(--primary))" />
        {/* La cuchilla y su peine. */}
        <rect x="14" y="8" width="64" height="16" rx="3" fill={`url(#${id}-steel)`} />
        {Array.from({ length: 15 }, (_, i) => (
          <rect key={i} x={16 + i * 4} y="0" width="2" height="10" rx="1" fill="hsl(var(--muted-foreground))" />
        ))}
      </svg>
    </div>
  );
}
