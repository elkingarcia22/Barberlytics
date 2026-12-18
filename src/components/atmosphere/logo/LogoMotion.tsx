import * as React from "react";
import { motion } from "framer-motion";
import { BarberlyticsLogo } from "@/components/ui/BarberlyticsLogo";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

interface GestureProps {
  still: boolean;
  height: number;
  /** Cuántas veces se repite después de la primera. */
  repeat: number;
}

const HIDDEN = "inset(0% 100% 0% 0%)";
const SHOWN = "inset(0% 0% 0% 0%)";
const SHINE_MASK = "linear-gradient(105deg, transparent 42%, black 50%, transparent 58%)";

function Heartbeat({ still, height, repeat }: GestureProps) {
  return (
    <motion.div animate={still ? undefined : { scale: [1, 1.16, 0.97, 1.09, 1] }} transition={{ duration: 1, repeat, repeatDelay: 0.9, ease: "easeInOut" }}>
      <BarberlyticsLogo variant="mark" height={height} title="" />
    </motion.div>
  );
}

function Loader({ still, height, repeat }: GestureProps) {
  return (
    <div className="relative">
      <BarberlyticsLogo variant="mark" height={height} gradient="mono" title="" className="opacity-15" />
      <motion.div
        className="absolute inset-0"
        initial={{ clipPath: still ? SHOWN : HIDDEN }}
        animate={still ? undefined : { clipPath: [HIDDEN, SHOWN, SHOWN] }}
        transition={{ duration: 1.5, times: [0, 0.75, 1], repeat, repeatDelay: 0.25, ease: "easeInOut" }}
      >
        <BarberlyticsLogo variant="mark" height={height} title="" />
      </motion.div>
    </div>
  );
}

function Entrance({ still, height, repeat }: GestureProps) {
  return (
    <motion.div
      initial={still ? false : { clipPath: HIDDEN, y: 10, opacity: 0 }}
      animate={still ? undefined : { clipPath: [HIDDEN, SHOWN, SHOWN], y: [10, 0, 0], opacity: [0, 1, 1] }}
      transition={{ duration: 3, times: [0, 0.3, 1], repeat, ease: [0.16, 1, 0.3, 1] }}
    >
      <BarberlyticsLogo height={height} title="" className="max-w-full" />
    </motion.div>
  );
}

function Shine({ still, height, repeat }: GestureProps) {
  return (
    <div className="relative">
      <BarberlyticsLogo height={height} title="" className="max-w-full" />
      {!still && (
        <motion.div
          aria-hidden
          className="absolute inset-0 text-primary-foreground brightness-200"
          style={{ maskImage: SHINE_MASK, WebkitMaskImage: SHINE_MASK, maskSize: "300% 100%", WebkitMaskSize: "300% 100%", maskRepeat: "no-repeat" }}
          animate={{ maskPosition: ["120% 0%", "-20% 0%"] }}
          transition={{ duration: 1.3, repeat, repeatDelay: 1.5, ease: "easeInOut" }}
        >
          <BarberlyticsLogo height={height} title="" className="max-w-full" />
        </motion.div>
      )}
    </div>
  );
}

export type LogoMotionKind = "heartbeat" | "loader" | "entrance" | "shine";

/** Latido y carga usan la flecha sola; entrada y brillo, el logotipo completo. */
const GESTURES: Record<LogoMotionKind, { piece: React.ComponentType<GestureProps>; height: number }> = {
  heartbeat: { piece: Heartbeat, height: 56 },
  loader: { piece: Loader, height: 56 },
  entrance: { piece: Entrance, height: 34 },
  shine: { piece: Shine, height: 34 },
};

export interface LogoMotionProps {
  /** El gesto: latido, carga, entrada o brillo. */
  kind: LogoMotionKind;
  /** Alto del logo en px. Por defecto 56 para la flecha y 34 para el logotipo. */
  height?: number;
  /** Con `false` hace el gesto una vez y se queda en el logo final. */
  loop?: boolean;
  /** Nombre accesible. Sin él la pieza es decorativa. */
  label?: string;
  className?: string;
}

/**
 * El logo de Barberlytics con un gesto corto: latido y carga sobre la flecha, entrada y brillo sobre
 * el logotipo. Con «reducir movimiento» se ve el logo final, quieto.
 */
export function LogoMotion({ kind, height, loop = true, label, className }: LogoMotionProps) {
  const still = useReducedMotion();
  const { piece: Gesture, height: defaultHeight } = GESTURES[kind];
  const naming = label ? ({ role: "img", "aria-label": label } as const) : ({ "aria-hidden": true } as const);
  return (
    <div {...naming} data-slot="logo-motion" data-kind={kind} className={cn("w-fit max-w-full text-text-primary", className)}>
      <Gesture still={still} height={height ?? defaultHeight} repeat={loop ? Infinity : 0} />
    </div>
  );
}
