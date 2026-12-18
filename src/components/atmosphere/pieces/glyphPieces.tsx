import { motion } from "framer-motion";
import { BarberGlyph } from "../BarberGlyph";
import type { PieceProps } from "./pieceProps";

/** El peine y la navaja de `BarberGlyph`, aquí como objetos a plena tinta y cada uno con su gesto. */

const STRANDS = [0, 1, 2, 3, 4];

/** El peine peina: va y viene sobre unos mechones que se ordenan a su paso. */
export function CombPiece({ still }: PieceProps) {
  return (
    <div aria-hidden className="relative flex h-28 w-44 items-start justify-center text-text-primary">
      <motion.div animate={still ? undefined : { x: [-22, 22, -22], rotate: [-7, 3, -7] }} transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}>
        <BarberGlyph kind="comb" strokeWidth={4} className="w-32" />
      </motion.div>
      <div className="absolute inset-x-4 bottom-0 flex justify-between">
        {STRANDS.map((index) => (
          <motion.span
            key={index}
            className="h-10 w-0.5 origin-top rounded-full bg-primary/60"
            animate={still ? undefined : { rotate: [14, -10, 14] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: index * 0.12 }}
          />
        ))}
      </div>
    </div>
  );
}

/** La navaja hace la pasada: baja en arco y vuelve, con un destello en la hoja. */
export function RazorPiece({ still }: PieceProps) {
  return (
    <div aria-hidden className="relative flex h-28 w-44 items-center justify-center text-text-primary">
      <motion.div className="relative" animate={still ? undefined : { rotate: [-12, 8, -12], y: [-6, 8, -6] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}>
        <BarberGlyph kind="razor" strokeWidth={5} className="w-40" />
        <motion.span
          className="absolute left-[30%] top-[38%] size-2 rounded-full bg-primary shadow-glow-brand"
          animate={still ? undefined : { x: [0, 60, 0], opacity: [0, 1, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}
