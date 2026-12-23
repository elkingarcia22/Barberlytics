import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ThemaIcon, type IconName } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { TouchSurface } from "./TouchSurface";
import { ORIGIN, useStage, type DemoGesture } from "./stageContext";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const still = (ms: number) => [{ to: ORIGIN, ms }];

/* ── Tocar ─────────────────────────────────────────────────────────────────────────────── */

const SYSTEMS = [
  { id: "ios", name: "iPhone", height: 44, fact: "Blanco en iPhone", says: "iPhone: el botón cambia de fondo." },
  { id: "android", name: "Android", height: 48, fact: "Blanco en Android", says: "Android: sale la onda desde el dedo." },
] as const;
const TAP_DEMOS: readonly DemoGesture[] = [-90, 90].map((x) => ({ from: { x, y: 14 }, path: still(260), rest: 1500 }));
const DONE_MS = 1100;

export function TapScene() {
  const { say } = useStage();
  const reduced = useReducedMotion();
  const [pressed, setPressed] = React.useState<number | null>(null);
  const [done, setDone] = React.useState<number | null>(null);
  const [wave, setWave] = React.useState(0);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const reset = () => {
    window.clearTimeout(timer.current);
    setPressed(null);
    setDone(null);
  };
  return (
    <TouchSurface
      demos={TAP_DEMOS}
      handlers={{
        reset,
        onStart: ({ x }) => {
          reset();
          const index = x < 0 ? 0 : 1;
          setPressed(index);
          setWave((value) => value + 1);
          say(SYSTEMS[index].says, SYSTEMS[index].fact);
        },
        onEnd: () => {
          setDone(pressed);
          setPressed(null);
          timer.current = window.setTimeout(() => setDone(null), DONE_MS);
        },
      }}
      className="grid cursor-pointer grid-cols-2 gap-6"
    >
      {SYSTEMS.map((system, index) => (
        <div key={system.id} className="flex w-[8.5rem] flex-col items-center gap-3">
          <span className="text-xs font-medium text-text-muted">{system.name}</span>
          <span
            className={cn("relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-primary font-semibold text-primary-foreground transition-[opacity,transform] duration-150", pressed === index && index === 0 && "scale-[0.98] opacity-70")}
            style={{ height: system.height }}
          >
            {index === 1 && pressed === 1 && !reduced && (
              <motion.span key={wave} aria-hidden className="absolute left-1/2 top-1/2 -ml-24 -mt-24 size-48 rounded-full bg-primary-foreground/30" initial={{ scale: 0.1 }} animate={{ scale: 1.3 }} transition={{ duration: 0.45, ease: EXPO }} />
            )}
            {done === index && <ThemaIcon name="check" size="sm" tone="inverse" />}
            {done === index ? "Cobrado" : "Cobrar"}
          </span>
        </div>
      ))}
    </TouchSurface>
  );
}

/* ── Mantener ──────────────────────────────────────────────────────────────────────────── */

const LONG_PRESS_MS = 350;
const MENU: readonly { icon: IconName; label: string }[] = [
  { icon: "chat", label: "Escribir" },
  { icon: "calendarAdd", label: "Agendar" },
  { icon: "copy", label: "Copiar celular" },
];
/** Pasado esto, ya no está quieto. */
const STILL_PT = 10;

export function HoldScene() {
  const { say, buzz } = useStage();
  const [isOpen, setIsOpen] = React.useState(false);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const cancel = () => window.clearTimeout(timer.current);
  return (
    <TouchSurface
      hold={LONG_PRESS_MS}
      demos={[{ from: { x: 40, y: 0 }, path: still(900), rest: 1900 }]}
      handlers={{
        reset: () => {
          cancel();
          setIsOpen(false);
        },
        onStart: () => {
          setIsOpen(false);
          say("Sin mover el dedo…");
          timer.current = window.setTimeout(() => {
            setIsOpen(true);
            buzz();
            say("Se abre el menú.", "En la agenda");
          }, LONG_PRESS_MS);
        },
        onMove: ({ x, y }) => {
          if (Math.hypot(x, y) > STILL_PT) cancel();
        },
        onEnd: () => {
          cancel();
          if (!isOpen) say("Muy corto: eso es un toque.");
        },
      }}
      className="w-64"
    >
      <motion.div animate={{ y: isOpen ? -72 : 0, scale: isOpen ? 1.04 : 1 }} transition={{ type: "spring", damping: 22, stiffness: 260 }} className={cn("flex h-16 items-center gap-3 rounded-2xl border bg-popover px-4 transition-shadow", isOpen ? "border-primary/60 shadow-2xl" : "border-border shadow-card")}>
        <span className="grid size-9 place-items-center rounded-full bg-primary/20 text-sm font-semibold text-primary">CP</span>
        <span className="font-semibold text-text-primary">Carlos Pérez</span>
      </motion.div>
      <AnimatePresence>
        {isOpen && (
          <motion.ul initial={{ opacity: 0, scale: 0.8, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.28, ease: EXPO }} className="absolute left-0 top-2 w-52 origin-top-left overflow-hidden rounded-2xl border border-border bg-popover shadow-2xl">
            {MENU.map((item, index) => (
              <li key={item.label} className={cn("flex h-11 items-center gap-3 px-4 text-sm text-text-primary", index > 0 && "border-t border-border/60")}>
                <ThemaIcon name={item.icon} className="size-4 text-primary" />
                {item.label}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </TouchSurface>
  );
}

/* ── Mantener para repetir ─────────────────────────────────────────────────────────────── */

const REPEAT_DELAY_MS = 400;
const REPEAT_EVERY_MS = 90;
const START_VALUE = 12;
const MAX_VALUE = 99;

export function RepeatScene() {
  const { say } = useStage();
  const [value, setValue] = React.useState(START_VALUE);
  const [side, setSide] = React.useState(0);
  const timers = React.useRef({ delay: 0, every: 0 });
  const stop = () => {
    window.clearTimeout(timers.current.delay);
    window.clearInterval(timers.current.every);
  };
  React.useEffect(() => {
    const current = timers.current;
    return () => {
      window.clearTimeout(current.delay);
      window.clearInterval(current.every);
    };
  }, []);
  const key = (direction: number, icon: IconName | null) => (
    <span className={cn("grid size-16 place-items-center rounded-2xl border text-text-primary transition-[transform,background-color] duration-150", side === direction ? "scale-95 border-primary/60 bg-primary/20" : "border-border bg-popover")}>
      {icon ? <ThemaIcon name={icon} className="size-6" /> : <span className="h-0.5 w-5 rounded-full bg-current" />}
    </span>
  );
  return (
    <TouchSurface
      hold={REPEAT_DELAY_MS}
      demos={[
        { from: { x: 104, y: 0 }, path: still(1700), rest: 900 },
        { from: { x: -104, y: 0 }, path: still(1500), rest: 1100 },
      ]}
      handlers={{
        reset: () => {
          stop();
          setSide(0);
          setValue(START_VALUE);
        },
        onStart: ({ x }) => {
          if (Math.abs(x) < 60) return;
          const direction = Math.sign(x);
          const step = () => setValue((current) => Math.min(MAX_VALUE, Math.max(0, current + direction)));
          stop();
          setSide(direction);
          step();
          say("Un toque suma o resta uno.");
          timers.current.delay = window.setTimeout(() => {
            say("Y ahora avanza solo.", "Empieza a los");
            timers.current.every = window.setInterval(step, REPEAT_EVERY_MS);
          }, REPEAT_DELAY_MS);
        },
        onEnd: () => {
          stop();
          setSide(0);
          say("Al soltar, se detiene.", "Avanza cada");
        },
      }}
      className="flex w-[17rem] cursor-pointer items-center justify-between"
    >
      {key(-1, null)}
      <span className="font-heading text-6xl font-bold tabular-nums text-text-primary">{value}</span>
      {key(1, "plus")}
    </TouchSurface>
  );
}
