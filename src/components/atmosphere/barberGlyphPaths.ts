/** Los trazos del peine y la navaja, sin React: los pintan `BarberGlyph` en la web y en la app. */
export type BarberGlyphKind = "comb" | "razor";

export interface GlyphStroke {
  d: string;
  /** Si el trazo no lleva el grosor de la pieza. */
  strokeWidth?: number;
  dash?: string;
}

export interface GlyphDrawing {
  width: number;
  height: number;
  strokeWidth: number;
  strokes: readonly GlyphStroke[];
}

const COMB_TEETH = Array.from({ length: 26 }, (_, index) => 34 + index * 14);

export const BARBER_GLYPHS: Readonly<Record<BarberGlyphKind, GlyphDrawing>> = {
  comb: {
    width: 420,
    height: 130,
    strokeWidth: 2,
    strokes: [
      { d: "M21 6H399A15 15 0 0 1 399 36H21A15 15 0 0 1 21 6Z" },
      ...COMB_TEETH.map((x) => ({ d: `M${x} 36V${x % 28 === 6 ? 118 : 108}` })),
    ],
  },
  razor: {
    width: 560,
    height: 220,
    strokeWidth: 2.5,
    strokes: [
      // Hoja
      { d: "M92 96 L392 46 C418 42 436 54 438 74 L440 96 C441 110 430 118 414 118 L96 118 Z" },
      { d: "M118 108 L400 108", strokeWidth: 1.5, dash: "2 8" },
      { d: "M392 46 L396 30 L420 26" },
      // Pivote
      { d: "M85 107a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" },
      { d: "M91 107a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" },
      // Mango abierto, cayendo hacia la derecha
      { d: "M100 120 L450 196 C470 200 478 186 470 176 L118 96 C104 92 96 104 100 120 Z" },
      { d: "M126 110 L440 180", strokeWidth: 1.5 },
    ],
  },
};
