import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { TouchSurface } from "./TouchSurface";
import { useStage, type DemoGesture } from "./stageContext";

const SETTLE = { type: "spring", damping: 24, stiffness: 240 } as const;
const across = (to: number, ms: number, hold = 250) => [
  { to: { x: to, y: 0 }, ms },
  { to: { x: to, y: 0 }, ms: hold },
];

/* ── Deslizar una fila ─────────────────────────────────────────────────────────────────── */

const ROW_WIDTH = 300;
const ACTION = 80;
const OPEN = ACTION * 2;
const FULL = Math.round(ROW_WIDTH * 0.55);
const ROW_DEMOS: readonly DemoGesture[] = [
  { from: { x: 90, y: 0 }, path: across(-120, 900), rest: 1500 },
  { from: { x: 120, y: 0 }, path: across(-90, 700, 400), rest: 1900 },
];

export function SwipeRowScene() {
  const { say, buzz } = useStage();
  const x = useMotionValue(0);
  const base = React.useRef(0);
  const wasFull = React.useRef(false);
  const [isFull, setIsFull] = React.useState(false);
  const [isSent, setIsSent] = React.useState(false);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const revealed = useTransform(x, (value) => Math.max(0, -value));
  const settle = (to: number) => {
    base.current = to;
    animate(x, to, SETTLE);
  };
  const setFull = (next: boolean) => {
    if (next !== wasFull.current && next) buzz();
    wasFull.current = next;
    setIsFull(next);
  };
  const offset = (moved: number) => Math.min(0, Math.max(-ROW_WIDTH, base.current + moved));
  return (
    <TouchSurface
      demos={ROW_DEMOS}
      handlers={{
        reset: () => {
          window.clearTimeout(timer.current);
          setFull(false);
          setIsSent(false);
          settle(0);
        },
        onStart: () => {
          window.clearTimeout(timer.current);
          setIsSent(false);
          x.stop();
        },
        onMove: (moved) => {
          const next = offset(moved.x);
          x.set(next);
          // Abierta ya deja ver las dos acciones: para ejecutar hay que pasar de ahí.
          const full = -next >= FULL && -next > OPEN;
          setFull(full);
          if (full) say(`${Math.round(-next)} pt. Suelta y se ejecuta.`, "Se ejecuta desde");
          else if (-next >= ACTION / 2) say(`${Math.round(-next)} pt. Suelta y queda abierta.`, "Queda abierta desde");
          else say(`${Math.round(-next)} pt. Suelta y vuelve a su sitio.`);
        },
        onEnd: (moved) => {
          const next = -offset(moved.x);
          setFull(false);
          if (next >= FULL && next > OPEN) {
            settle(-ROW_WIDTH);
            setIsSent(true);
            say("Hecho: se abrió el mensaje.", "Se ejecuta desde");
            timer.current = window.setTimeout(() => {
              setIsSent(false);
              settle(0);
            }, 1100);
          } else settle(next >= ACTION / 2 ? -OPEN : 0);
        },
      }}
      className="h-[72px] overflow-visible"
    >
      <div className="relative h-full overflow-hidden rounded-2xl border border-border bg-popover shadow-card" style={{ width: ROW_WIDTH }}>
        <motion.div aria-hidden style={{ width: revealed }} className="absolute inset-y-0 right-0 flex overflow-hidden">
          <span className={cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-1 overflow-hidden bg-primary text-xs font-semibold text-primary-foreground transition-[flex-grow] duration-300 ease-out-expo", (isFull || isSent) && "grow-[20]")}>
            <ThemaIcon name={isSent ? "check" : "chat"} size="sm" tone="inverse" />
            {isSent ? "Enviado" : "Mensaje"}
          </span>
          <span className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 overflow-hidden bg-muted text-xs font-semibold text-text-primary">
            <ThemaIcon name="phone" size="sm" />
            Llamar
          </span>
        </motion.div>
        <motion.div style={{ x }} className="absolute inset-0 flex items-center gap-3 bg-popover px-4">
          <span className="grid size-10 place-items-center rounded-full bg-primary/20 text-sm font-semibold text-primary">CP</span>
          <span className="font-semibold text-text-primary">Carlos Pérez</span>
        </motion.div>
      </div>
    </TouchSurface>
  );
}

/* ── Cambiar de periodo ────────────────────────────────────────────────────────────────── */

const DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const FIRST_DATE = 21;
const DAY_WIDTH = 264;
const DAY_NEED = DAY_WIDTH * 0.25;
const FLING = 800;
const FOLLOW = 0.3;
const PERIOD_DEMOS: readonly DemoGesture[] = [
  { from: { x: 60, y: 30 }, path: across(-110, 650, 120) },
  { from: { x: -20, y: 30 }, path: across(-40, 500, 200) },
  { from: { x: -60, y: 30 }, path: across(110, 650, 120) },
];

export function PeriodScene() {
  const { say, buzz } = useStage();
  const [index, setIndex] = React.useState(1);
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-DAY_WIDTH * 0.8, 0, DAY_WIDTH * 0.8], [0, 1, 0]);
  const pass = (direction: number) => {
    const next = Math.min(DAYS.length - 1, Math.max(0, index + direction));
    if (next === index) return void animate(x, 0, SETTLE);
    buzz();
    void animate(x, -direction * DAY_WIDTH, { duration: 0.16, ease: "easeIn" }).then(() => {
      setIndex(next);
      x.set(direction * DAY_WIDTH * 0.6);
      animate(x, 0, SETTLE);
    });
  };
  return (
    <TouchSurface
      demos={PERIOD_DEMOS}
      handlers={{
        reset: () => void animate(x, 0, SETTLE),
        onStart: () => x.stop(),
        onMove: (moved) => {
          x.set(moved.x * FOLLOW);
          const far = Math.abs(moved.x);
          if (far >= DAY_NEED) say(`${Math.round(far)} pt. Suelta y cambia de día.`, "Distancia");
          else say(`${Math.round(far)} pt. Aún vuelve al mismo día.`, "Acompaña al dedo");
        },
        onEnd: (moved, velocity) => {
          const isFling = Math.abs(velocity.x) >= FLING && Math.sign(velocity.x) === Math.sign(moved.x);
          if (Math.abs(moved.x) < DAY_NEED && !isFling) return void animate(x, 0, SETTLE);
          say(isFling ? "Con un tirón también cambia." : "Cambió de día.", isFling ? "O un tirón de" : "Distancia");
          pass(moved.x < 0 ? 1 : -1);
        },
      }}
      className="overflow-visible"
    >
      <div className="relative h-52 overflow-hidden rounded-3xl border border-border bg-popover shadow-card" style={{ width: DAY_WIDTH }}>
        <motion.div style={{ x, opacity }} className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-medium text-text-secondary">{DAYS[index]}</span>
          <span className="font-heading text-8xl font-bold leading-none tabular-nums text-text-primary">{FIRST_DATE + index}</span>
        </motion.div>
        <span aria-hidden className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
          {DAYS.map((day, dot) => (
            <span key={day} className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300", dot === index ? "w-5 bg-primary" : "w-1.5 bg-foreground/20")} />
          ))}
        </span>
      </div>
    </TouchSurface>
  );
}

/* ── Recorrer una gráfica ──────────────────────────────────────────────────────────────── */

const SALES = [620, 540, 780, 810, 1240, 1480, 960];
const WEEK = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const CHART = { width: 300, height: 120 };
const TAKE_X = 8;
const pointAt = (index: number) => ({ x: (index / (SALES.length - 1)) * CHART.width, y: CHART.height - (SALES[index] / 1600) * CHART.height });
const CURVE = SALES.map((_, index) => {
  const { x, y } = pointAt(index);
  if (index === 0) return `M${x},${y}`;
  const before = pointAt(index - 1);
  const middle = (before.x + x) / 2;
  return `C${middle},${before.y} ${middle},${y} ${x},${y}`;
}).join(" ");

export function ScrubScene() {
  const { say, buzz } = useStage();
  const [index, setIndex] = React.useState(5);
  const from = React.useRef(0);
  const isTaken = React.useRef(false);
  const last = React.useRef(5);
  const go = (x: number) => {
    const next = Math.min(SALES.length - 1, Math.max(0, Math.round(((x + CHART.width / 2) / CHART.width) * (SALES.length - 1))));
    if (next !== last.current) buzz();
    last.current = next;
    setIndex(next);
  };
  const spot = pointAt(index);
  return (
    <TouchSurface
      demos={[
        {
          from: { x: 100, y: 40 },
          path: [
            { to: { x: -230, y: 0 }, ms: 1900 },
            { to: { x: 0, y: 0 }, ms: 1700 },
          ],
        },
      ]}
      handlers={{
        reset: () => {
          isTaken.current = false;
          last.current = 5;
          setIndex(5);
        },
        onStart: (at) => {
          from.current = at.x;
          isTaken.current = false;
        },
        onMove: (moved) => {
          if (Math.abs(moved.x) >= TAKE_X) isTaken.current = true;
          if (!isTaken.current) return;
          say("La cifra va con el dedo.", "La toma con");
          go(from.current + moved.x);
        },
        onEnd: () => {
          if (!isTaken.current) go(from.current);
          say("Al soltar, se queda en el último punto.");
        },
      }}
      className="flex flex-col gap-5"
    >
      <p className="flex items-baseline gap-2.5" style={{ width: CHART.width }}>
        <span className="font-heading text-5xl font-bold tabular-nums text-text-primary">${SALES[index].toLocaleString("es-CO")}</span>
        <span className="text-base font-medium text-primary">{WEEK[index]}</span>
      </p>
      <div className="relative" style={CHART}>
        <svg viewBox={`0 0 ${CHART.width} ${CHART.height}`} className="size-full overflow-visible text-primary" aria-hidden>
          <path d={`${CURVE} L${CHART.width},${CHART.height} L0,${CHART.height} Z`} fill="currentColor" opacity="0.14" />
          <path d={CURVE} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-primary/50 transition-transform duration-150" style={{ transform: `translateX(${spot.x}px)` }} />
        <span aria-hidden className="absolute -left-2 -top-2 size-4 rounded-full border-[3px] border-popover bg-primary shadow transition-transform duration-150" style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }} />
      </div>
    </TouchSurface>
  );
}
