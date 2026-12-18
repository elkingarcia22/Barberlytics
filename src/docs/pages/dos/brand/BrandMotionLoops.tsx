import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";

/**
 * Los movimientos sencillos del logo: cuatro bucles cortos para el día a día (cargar, entrar,
 * llamar la atención). Tocar una tarjeta la vuelve a empezar.
 */

const HIDDEN = "inset(0% 100% 0% 0%)";
const SHOWN = "inset(0% 0% 0% 0%)";
const SHINE_MASK = "linear-gradient(105deg, transparent 42%, black 50%, transparent 58%)";

function Heartbeat({ still }: { still: boolean }) {
  return (
    <motion.div animate={still ? undefined : { scale: [1, 1.16, 0.97, 1.09, 1] }} transition={{ duration: 1, repeat: Infinity, repeatDelay: 0.9, ease: "easeInOut" }}>
      <BarberlyticsLogo variant="mark" height={56} title="" />
    </motion.div>
  );
}

function Loader({ still }: { still: boolean }) {
  return (
    <div className="relative">
      <BarberlyticsLogo variant="mark" height={56} gradient="mono" title="" className="opacity-15" />
      <motion.div
        className="absolute inset-0"
        initial={{ clipPath: still ? SHOWN : HIDDEN }}
        animate={still ? undefined : { clipPath: [HIDDEN, SHOWN, SHOWN] }}
        transition={{ duration: 1.5, times: [0, 0.75, 1], repeat: Infinity, repeatDelay: 0.25, ease: "easeInOut" }}
      >
        <BarberlyticsLogo variant="mark" height={56} title="" />
      </motion.div>
    </div>
  );
}

function Entrance({ still }: { still: boolean }) {
  return (
    <motion.div
      initial={still ? false : { clipPath: HIDDEN, y: 10, opacity: 0 }}
      animate={still ? undefined : { clipPath: [HIDDEN, SHOWN, SHOWN], y: [10, 0, 0], opacity: [0, 1, 1] }}
      transition={{ duration: 3, times: [0, 0.3, 1], repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
    >
      <BarberlyticsLogo height={34} title="" className="max-w-full" />
    </motion.div>
  );
}

function Shine({ still }: { still: boolean }) {
  return (
    <div className="relative">
      <BarberlyticsLogo height={34} title="" className="max-w-full" />
      {!still && (
        <motion.div
          aria-hidden
          className="absolute inset-0 text-primary-foreground brightness-200"
          style={{ maskImage: SHINE_MASK, WebkitMaskImage: SHINE_MASK, maskSize: "300% 100%", WebkitMaskSize: "300% 100%", maskRepeat: "no-repeat" }}
          animate={{ maskPosition: ["120% 0%", "-20% 0%"] }}
          transition={{ duration: 1.3, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }}
        >
          <BarberlyticsLogo height={34} title="" className="max-w-full" />
        </motion.div>
      )}
    </div>
  );
}

const LOOPS = [
  { id: "latido", name: "Latido", use: "Algo está vivo o pide atención.", piece: Heartbeat },
  { id: "carga", name: "Carga", use: "Mientras la pantalla espera datos.", piece: Loader },
  { id: "entrada", name: "Entrada", use: "El logo aparece en una cabecera.", piece: Entrance },
  { id: "brillo", name: "Brillo", use: "Un logro o un momento premium.", piece: Shine },
] as const;

export function BrandMotionLoops() {
  const still = useReducedMotion() ?? false;
  const [runs, setRuns] = React.useState<Record<string, number>>({});
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {LOOPS.map((loop, index) => {
        const Piece = loop.piece;
        return (
          <button
            key={loop.id}
            type="button"
            onClick={() => setRuns((current) => ({ ...current, [loop.id]: (current[loop.id] ?? 0) + 1 }))}
            aria-label={`${loop.name}: volver a empezar`}
            className="dos-rise group flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-surface text-left transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ "--i": index } as React.CSSProperties}
          >
            <span className="flex h-[180px] items-center justify-center px-6 text-text-primary">
              <Piece key={runs[loop.id] ?? 0} still={still} />
            </span>
            <span className="border-t border-border/60 px-5 py-4">
              <span className="block text-sm font-semibold text-text-primary">{loop.name}</span>
              <span className="block text-sm text-text-secondary">{loop.use}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
