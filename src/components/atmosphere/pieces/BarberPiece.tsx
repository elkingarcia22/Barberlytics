import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { ClipperPiece } from "./ClipperPiece";
import { BrushPiece, ChairPiece, DryerPiece, LotionPiece, MirrorPiece, ScissorsPiece, SprayPiece, TowelPiece } from "./craftPieces";
import { CombPiece, RazorPiece } from "./glyphPieces";
import type { PieceProps } from "./pieceProps";

export type BarberPieceKind = "clipper" | "scissors" | "comb" | "razor" | "brush" | "chair" | "spray" | "dryer" | "mirror" | "towel" | "lotion";

const PIECES: Record<BarberPieceKind, React.ComponentType<PieceProps>> = {
  clipper: ClipperPiece,
  scissors: ScissorsPiece,
  comb: CombPiece,
  razor: RazorPiece,
  brush: BrushPiece,
  chair: ChairPiece,
  spray: SprayPiece,
  dryer: DryerPiece,
  mirror: MirrorPiece,
  towel: TowelPiece,
  lotion: LotionPiece,
};

/** El lado del cuadro en el que están dibujadas todas las piezas. */
const BASE_SIZE = 176;

export interface BarberPieceProps {
  /** Qué objeto del oficio se pinta. */
  kind: BarberPieceKind;
  /** Lado del cuadro en px; el dibujo escala con él. */
  size?: number;
  /** Con `false` la pieza se queda quieta. */
  animated?: boolean;
  className?: string;
}

/**
 * Un objeto de la barbería con su gesto en bucle: la máquina zumba, las tijeras cortan, la silla
 * sube. El cuerpo va en el gradiente de marca y la línea en la tinta del tema. Decorativo: lleva
 * `aria-hidden` y con «reducir movimiento» se queda quieto.
 */
export function BarberPiece({ kind, size = BASE_SIZE, animated = true, className }: BarberPieceProps) {
  const reduced = useReducedMotion();
  const Piece = PIECES[kind];
  return (
    <div aria-hidden data-slot="barber-piece" data-kind={kind} className={cn("pointer-events-none flex shrink-0 items-center justify-center", className)} style={{ width: size, height: size }}>
      <div className="shrink-0" style={{ transform: `scale(${size / BASE_SIZE})` }}>
        <Piece still={reduced || !animated} />
      </div>
    </div>
  );
}
