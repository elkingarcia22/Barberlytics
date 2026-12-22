import * as React from "react";

import { cn } from "@/lib/utils";
import { BARBER_GLYPHS, type BarberGlyphKind } from "./barberGlyphPaths";

export type { BarberGlyphKind };

export interface BarberGlyphProps extends React.SVGProps<SVGSVGElement> {
  /** `comb` es el peine; `razor`, la navaja abierta. */
  kind: BarberGlyphKind;
  /** Flota despacio (14 s) con la inclinación de `rotate`. */
  floating?: boolean;
  /** Grados de inclinación en reposo. */
  rotate?: number;
}

/**
 * Grafismos de fondo en línea: un peine y una navaja de afeitar. Van con
 * `currentColor` a muy baja opacidad detrás de una sección; son textura, no
 * contenido, así que siempre llevan `aria-hidden`. El tamaño lo pone el
 * ancho (`w-[40rem]`) y la posición, el padre `relative`.
 */
export function BarberGlyph({ kind, floating = false, rotate = 0, className, style, ...props }: BarberGlyphProps) {
  const glyph = BARBER_GLYPHS[kind];
  return (
    <svg
      viewBox={`0 0 ${glyph.width} ${glyph.height}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={glyph.strokeWidth}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
      focusable="false"
      data-slot="barber-glyph"
      data-kind={kind}
      className={cn("pointer-events-none", floating && "float-slow", className)}
      style={{ ...style, "--float-rot": `${rotate}deg`, ...(floating ? {} : { transform: `rotate(${rotate}deg)` }) } as React.CSSProperties}
      {...props}
    >
      {glyph.strokes.map(({ d, strokeWidth, dash }) => (
        <path key={d} d={d} strokeWidth={strokeWidth} strokeDasharray={dash} />
      ))}
    </svg>
  );
}
