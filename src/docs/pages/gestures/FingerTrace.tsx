import { motion, type TargetAndTransition } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { GestureTrace } from "./gesturesData";

/**
 * El recorrido del dedo, dibujado: un punto que hace el gesto en bucle. Con menos movimiento queda
 * quieto y la línea punteada cuenta hacia dónde va.
 */
interface TraceSpec {
  /** Hacia dónde va, como línea punteada de 48×48. */
  path: string;
  dot: TargetAndTransition;
  second?: TargetAndTransition;
  /** Dónde descansa el punto, desde el centro. */
  rest: { x: number; y: number };
  duration: number;
}

const TRACES: Readonly<Record<GestureTrace, TraceSpec>> = {
  tap: { path: "", rest: { x: 0, y: 0 }, dot: { scale: [1.25, 0.8, 1.25] }, duration: 0.9 },
  hold: { path: "", rest: { x: 0, y: 0 }, dot: { scale: [1.25, 0.8, 0.8, 0.8, 1.25] }, duration: 2 },
  left: { path: "M36 24H10", rest: { x: 12, y: 0 }, dot: { x: [12, -12, -12, 12] }, duration: 1.8 },
  sides: { path: "M8 24H40", rest: { x: 0, y: 0 }, dot: { x: [0, -14, 0, 14, 0] }, duration: 2.4 },
  scrub: { path: "M6 30C14 30 16 16 24 18S36 30 42 14", rest: { x: 0, y: -4 }, dot: { x: [-16, 0, 16, 0, -16], y: [6, -6, -4, -6, 6] }, duration: 3 },
  down: { path: "M24 10V38", rest: { x: 0, y: -12 }, dot: { y: [-12, 12, 12, -12] }, duration: 1.8 },
  lift: { path: "M24 40V8", rest: { x: 0, y: 12 }, dot: { scale: [1, 0.8, 0.8, 1], y: [12, 12, -12, 12] }, duration: 2.2 },
  pinch: { path: "M24 24L38 10M24 24L10 38", rest: { x: 4, y: -4 }, dot: { x: [4, 13, 4], y: [-4, -13, -4] }, second: { x: [-4, -13, -4], y: [4, 13, 4] }, duration: 1.8 },
};

export function FingerTrace({ trace, active = true, className }: { trace: GestureTrace; active?: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const spec = TRACES[trace];
  const isMoving = active && !reduced;
  const transition = { duration: spec.duration, repeat: Infinity, repeatDelay: 0.4, ease: "easeInOut" as const };
  const dots = [
    { key: "a", animate: spec.dot, rest: spec.rest },
    ...(spec.second ? [{ key: "b", animate: spec.second, rest: { x: -spec.rest.x, y: -spec.rest.y } }] : []),
  ];
  return (
    <span aria-hidden className={cn("relative flex size-12 shrink-0 items-center justify-center", className)}>
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full">
        {spec.path && <path d={spec.path} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round" className="opacity-50" />}
        {trace === "hold" && <circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 4" className="opacity-50" />}
      </svg>
      {dots.map((dot) => (
        <motion.span
          key={`${dot.key}-${isMoving}`}
          className="absolute size-4 rounded-full border-2 border-current after:absolute after:inset-0.5 after:rounded-full after:bg-current after:opacity-50"
          initial={dot.rest}
          animate={isMoving ? dot.animate : dot.rest}
          transition={isMoving ? transition : { duration: 0 }}
        />
      ))}
    </span>
  );
}
