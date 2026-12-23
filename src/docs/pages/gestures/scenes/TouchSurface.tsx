import * as React from "react";
import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { ORIGIN, useStage, type DemoGesture, type GestureHandlers, type Point } from "./stageContext";

interface TouchSurfaceProps {
  handlers: GestureHandlers;
  demos: readonly DemoGesture[];
  /** Hacia dónde sigue desplazándose la página con el dedo encima. */
  scroll?: "y" | "none";
  /** Lo que tarda en reconocerse, en ms: el dedo pinta cuánto le falta. */
  hold?: number;
  /** Enseña el segundo dedo, enfrente del primero. */
  isMirrored?: boolean;
  className?: string;
  children: React.ReactNode;
}

const FIRST_DEMO_MS = 500;
const DEMO_REST_MS = 1300;
/** La velocidad se mide en lo último que hizo el dedo, no en todo el recorrido. */
const VELOCITY_WINDOW_MS = 90;

const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * La pieza que se toca. El dedo de muestra y el de la persona pasan por las mismas funciones: lo que se ve en la
 * muestra es lo que pasa al hacerlo.
 */
export function TouchSurface({ handlers, demos, scroll = "y", hold, isMirrored = false, className, children }: TouchSurfaceProps) {
  const { isDemo, takeOver } = useStage();
  const box = React.useRef<HTMLDivElement>(null);
  const isVisible = useInView(box, { amount: 0.4 });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mirrorX = useTransform(x, (value) => -value);
  const mirrorY = useTransform(y, (value) => -value);
  const [finger, setFinger] = React.useState<"hidden" | "down">("hidden");
  const live = React.useRef({ handlers, demos });
  React.useLayoutEffect(() => {
    live.current = { handlers, demos };
  });
  const stopDemo = React.useRef<() => void>(undefined);

  React.useEffect(() => {
    if (!isDemo || !isVisible) return;
    let isAlive = true;
    let leg: ReturnType<typeof animate> | undefined;
    const play = async ({ from, path, rest = DEMO_REST_MS }: DemoGesture) => {
      x.set(from.x);
      y.set(from.y);
      setFinger("down");
      live.current.handlers.onStart?.(from);
      let last = ORIGIN;
      for (const { to, ms } of path) {
        const start = last;
        leg = animate(0, 1, {
          duration: ms / 1000,
          ease: "easeInOut",
          onUpdate: (t) => {
            if (!isAlive) return;
            last = { x: start.x + (to.x - start.x) * t, y: start.y + (to.y - start.y) * t };
            x.set(from.x + last.x);
            y.set(from.y + last.y);
            if (to.x !== start.x || to.y !== start.y) live.current.handlers.onMove?.(last);
          },
        });
        await leg;
        if (!isAlive) return;
        last = to;
      }
      live.current.handlers.onEnd?.(last, ORIGIN);
      setFinger("hidden");
      await wait(rest);
    };
    const loop = async () => {
      live.current.handlers.reset();
      await wait(FIRST_DEMO_MS);
      for (let index = 0; isAlive; index += 1) await play(live.current.demos[index % live.current.demos.length]);
    };
    const stop = () => {
      if (!isAlive) return;
      isAlive = false;
      leg?.stop();
      setFinger("hidden");
      live.current.handlers.reset();
    };
    stopDemo.current = stop;
    void loop();
    return stop;
  }, [isDemo, isVisible, x, y]);

  const touches = React.useRef(new Map<number, Point>());
  const drag = React.useRef<{ id: number; origin: Point; trail: { at: number; moved: Point }[]; spread: number } | null>(null);

  const down = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const at = { x: event.clientX, y: event.clientY };
    touches.current.set(event.pointerId, at);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    if (drag.current) {
      const [first, second] = [...touches.current.values()];
      if (second) drag.current.spread = distance(first, second);
      return;
    }
    stopDemo.current?.();
    takeOver();
    const rect = event.currentTarget.getBoundingClientRect();
    const from = { x: at.x - rect.left - rect.width / 2, y: at.y - rect.top - rect.height / 2 };
    x.set(from.x);
    y.set(from.y);
    setFinger("down");
    drag.current = { id: event.pointerId, origin: at, trail: [{ at: event.timeStamp, moved: ORIGIN }], spread: 0 };
    live.current.handlers.onStart?.(from);
  };

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || !touches.current.has(event.pointerId)) return;
    touches.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (current.spread > 0) {
      const [first, second] = [...touches.current.values()];
      if (second) live.current.handlers.onPinch?.(distance(first, second) / current.spread);
      return;
    }
    const moved = { x: event.clientX - current.origin.x, y: event.clientY - current.origin.y };
    const before = current.trail.at(-1)?.moved ?? ORIGIN;
    x.set(x.get() + moved.x - before.x);
    y.set(y.get() + moved.y - before.y);
    current.trail = [...current.trail.filter((step) => event.timeStamp - step.at < VELOCITY_WINDOW_MS), { at: event.timeStamp, moved }];
    live.current.handlers.onMove?.(moved);
  };

  const up = (event: React.PointerEvent<HTMLDivElement>) => {
    touches.current.delete(event.pointerId);
    const current = drag.current;
    if (!current || touches.current.size > 0) return;
    drag.current = null;
    setFinger("hidden");
    // El navegador se quedó con el dedo (la página se desplaza): no es un gesto.
    if (event.type === "pointercancel") return live.current.handlers.reset();
    const last = current.trail.at(-1) ?? { at: event.timeStamp, moved: ORIGIN };
    const recent = current.trail.find((step) => event.timeStamp - step.at < VELOCITY_WINDOW_MS) ?? last;
    const seconds = Math.max(event.timeStamp - recent.at, 1) / 1000;
    live.current.handlers.onEnd?.(last.moved, { x: (last.moved.x - recent.moved.x) / seconds, y: (last.moved.y - recent.moved.y) / seconds });
  };

  return (
    <div
      ref={box}
      data-gesture-surface
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className={cn("relative select-none", scroll === "none" ? "touch-none" : "touch-pan-y", finger === "down" ? "cursor-grabbing" : "cursor-grab", className)}
    >
      {children}
      <Finger x={x} y={y} isDown={finger === "down"} hold={hold} />
      {isMirrored && <Finger x={mirrorX} y={mirrorY} isDown={finger === "down"} />}
    </div>
  );
}

const RING = 2 * Math.PI * 25;

/** La huella: un disco que pulsa y, si el gesto pide esperar, un anillo que se llena. */
function Finger({ x, y, isDown, hold }: { x: ReturnType<typeof useMotionValue<number>>; y: ReturnType<typeof useMotionValue<number>>; isDown: boolean; hold?: number }) {
  return (
    <motion.span aria-hidden style={{ x, y }} className="pointer-events-none absolute left-1/2 top-1/2 z-30 size-0">
      <motion.span
        initial={false}
        animate={{ opacity: isDown ? 1 : 0, scale: isDown ? 1 : 1.7 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -left-[22px] -top-[22px] block size-11 rounded-full border-2 border-foreground/80 bg-foreground/25 shadow-lg"
      />
      {hold && isDown && (
        <svg viewBox="0 0 56 56" className="absolute -left-7 -top-7 size-14 -rotate-90 text-primary">
          <motion.circle cx="28" cy="28" r="25" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray={RING} initial={{ strokeDashoffset: RING }} animate={{ strokeDashoffset: 0 }} transition={{ duration: hold / 1000, ease: "linear" }} />
        </svg>
      )}
    </motion.span>
  );
}
