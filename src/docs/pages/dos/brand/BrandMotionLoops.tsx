import { motion } from "framer-motion";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { MotionTiles, type MotionTile } from "./BrandMotionTiles";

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

const LOOPS: readonly MotionTile[] = [
  { id: "latido", name: "Latido", use: "Algo está vivo o pide atención.", piece: Heartbeat },
  { id: "carga", name: "Carga", use: "Mientras la pantalla espera datos.", piece: Loader },
  { id: "entrada", name: "Entrada", use: "El logo aparece en una cabecera.", piece: Entrance },
  { id: "brillo", name: "Brillo", use: "Un logro o un momento premium.", piece: Shine },
];

export function BrandMotionLoops() {
  return <MotionTiles items={LOOPS} className="xl:grid-cols-4" />;
}
