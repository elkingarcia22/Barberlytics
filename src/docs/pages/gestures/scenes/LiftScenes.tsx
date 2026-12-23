import * as React from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { TouchSurface } from "./TouchSurface";
import { useStage } from "./stageContext";

const MAKE_ROOM = { type: "spring", damping: 22, stiffness: 260, mass: 0.6 } as const;

/* ── Reordenar ─────────────────────────────────────────────────────────────────────────── */

const SLOT = 64;
const LIFT_SCALE = 1.02;
const SERVICES = ["Corte", "Barba", "Cejas"];

export function ReorderScene() {
  const { say, buzz } = useStage();
  const [order, setOrder] = React.useState(SERVICES);
  const [held, setHeld] = React.useState<string | null>(null);
  const [shift, setShift] = React.useState(0);
  const live = React.useRef({ order: SERVICES, slot: 0 });
  const place = (next: string[]) => {
    live.current.order = next;
    setOrder(next);
  };
  const slotOf = (y: number) => Math.min(SERVICES.length - 1, Math.max(0, Math.floor((y + (SLOT * SERVICES.length) / 2) / SLOT)));
  return (
    <TouchSurface
      scroll="none"
      demos={[
        {
          from: { x: 112, y: -SLOT },
          path: [
            { to: { x: 0, y: 0 }, ms: 250 },
            { to: { x: 0, y: SLOT * 2 }, ms: 1300 },
            { to: { x: 0, y: SLOT * 2 }, ms: 250 },
          ],
        },
      ]}
      handlers={{
        reset: () => {
          setHeld(null);
          setShift(0);
          place(SERVICES);
        },
        onStart: ({ y }) => {
          live.current.slot = slotOf(y);
          setShift(live.current.slot * SLOT);
          setHeld(live.current.order[live.current.slot]);
          say("La fila se levanta.", "Se levanta");
        },
        onMove: ({ y }) => {
          const current = live.current;
          const start = current.slot;
          const target = Math.min(SERVICES.length - 1, Math.max(0, start + Math.round(y / SLOT)));
          const name = held ?? current.order[start];
          const from = current.order.indexOf(name);
          if (target !== from) {
            const rest = current.order.filter((item) => item !== name);
            place([...rest.slice(0, target), name, ...rest.slice(target)]);
            buzz();
            say(`Ahora va en el puesto ${target + 1}.`, "Alto de fila");
          }
          setShift(Math.min((SERVICES.length - 1 - start) * SLOT + 12, Math.max(-start * SLOT - 12, y)) + start * SLOT);
        },
        onEnd: () => {
          setHeld(null);
          say("Al soltarla, encaja en su puesto.", "Alto de fila");
        },
      }}
      className="w-72"
    >
      <ul style={{ height: SLOT * SERVICES.length }}>
        {SERVICES.map((name) => {
          const isHeld = held === name;
          const index = order.indexOf(name);
          return (
            <Row key={name} name={name} position={index + 1} y={isHeld ? shift : index * SLOT} isHeld={isHeld} />
          );
        })}
      </ul>
    </TouchSurface>
  );
}

function Row({ name, position, y, isHeld }: { name: string; position: number; y: number; isHeld: boolean }) {
  return (
    <motion.li initial={false} animate={{ y, scale: isHeld ? LIFT_SCALE : 1 }} transition={isHeld ? { y: { duration: 0 }, scale: MAKE_ROOM } : MAKE_ROOM} className={cn("absolute inset-x-0 top-0 h-16 py-1", isHeld && "z-10")}>
      <span className={cn("flex h-full items-center gap-4 rounded-2xl border bg-popover px-4 transition-[box-shadow,border-color] duration-200", isHeld ? "border-primary/60 shadow-2xl" : "border-border")}>
        <span className="w-4 font-mono text-sm tabular-nums text-primary">{position}</span>
        <span className="flex-1 font-semibold text-text-primary">{name}</span>
        <span aria-hidden className={cn("grid gap-1 transition-colors", isHeld ? "text-primary" : "text-text-muted")}>
          {[0, 1, 2].map((line) => (
            <span key={line} className="block h-0.5 w-5 rounded-full bg-current" />
          ))}
        </span>
      </span>
    </motion.li>
  );
}

/* ── Mover una cita ────────────────────────────────────────────────────────────────────── */

const LONG_PRESS_MS = 350;
const HOUR = 60;
const QUARTER = HOUR / 4;
const FIRST_HOUR = 9;
const HOURS = 4;
const START_AT = HOUR;
const STILL_PT = 10;

const clock = (y: number) => {
  const minutes = FIRST_HOUR * 60 + Math.round(y / QUARTER) * 15;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
};

export function MoveAppointmentScene() {
  const { say, buzz } = useStage();
  const y = useMotionValue(START_AT);
  const [at, setAt] = React.useState(START_AT);
  const [isHeld, setIsHeld] = React.useState(false);
  const live = React.useRef({ timer: 0, base: START_AT, at: START_AT, held: false, moved: false });
  React.useEffect(() => {
    const current = live.current;
    return () => window.clearTimeout(current.timer);
  }, []);
  const hold = (next: boolean) => {
    live.current.held = next;
    setIsHeld(next);
  };
  const goTo = (next: number) => {
    live.current.at = next;
    setAt(next);
  };
  return (
    <TouchSurface
      scroll="none"
      hold={LONG_PRESS_MS}
      demos={[
        {
          from: { x: 30, y: START_AT + HOUR / 2 - (HOUR * HOURS) / 2 },
          path: [
            { to: { x: 0, y: 0 }, ms: 650 },
            { to: { x: 0, y: HOUR * 1.5 }, ms: 1200 },
            { to: { x: 0, y: HOUR * 1.5 }, ms: 300 },
          ],
          rest: 1700,
        },
      ]}
      handlers={{
        reset: () => {
          window.clearTimeout(live.current.timer);
          hold(false);
          live.current.base = START_AT;
          goTo(START_AT);
          animate(y, START_AT, MAKE_ROOM);
        },
        onStart: (point) => {
          const top = point.y + (HOUR * HOURS) / 2;
          live.current.moved = false;
          live.current.base = live.current.at;
          if (top < live.current.at || top > live.current.at + HOUR) return say("Pon el dedo en la cita.");
          say("Sin mover el dedo…");
          live.current.timer = window.setTimeout(() => {
            hold(true);
            buzz();
            say("Ya la llevas: muévela.", "Se toma a los");
          }, LONG_PRESS_MS);
        },
        onMove: (moved) => {
          const current = live.current;
          if (!current.held) {
            if (Math.hypot(moved.x, moved.y) > STILL_PT) window.clearTimeout(current.timer);
            return;
          }
          const next = Math.min(HOUR * (HOURS - 1), Math.max(0, current.base + moved.y));
          y.set(next);
          const snapped = Math.round(next / QUARTER) * QUARTER;
          if (snapped === current.at) return;
          current.moved = true;
          goTo(snapped);
          say(`Pasaría a las ${clock(snapped)}.`);
        },
        onEnd: () => {
          const current = live.current;
          window.clearTimeout(current.timer);
          if (!current.held) return say("Primero mantén el dedo quieto en la cita.");
          hold(false);
          animate(y, current.at, MAKE_ROOM);
          if (!current.moved) return say("Sin moverla, abre sus acciones.");
          buzz();
          say(`Listo: quedó a las ${clock(current.at)}.`);
        },
      }}
      className="w-72"
    >
      <div className="relative" style={{ height: HOUR * HOURS }}>
        {Array.from({ length: HOURS }, (_, index) => (
          <span key={index} aria-hidden className="absolute inset-x-0 flex items-start gap-3 border-t border-border text-xs tabular-nums text-text-muted" style={{ top: index * HOUR }}>
            <span className="-mt-2 bg-surface-subtle pr-2">{FIRST_HOUR + index}:00</span>
          </span>
        ))}
        {isHeld && <span aria-hidden className="absolute left-14 right-0 rounded-2xl border-2 border-dashed border-primary/60" style={{ top: at, height: HOUR }} />}
        <motion.div style={{ y, height: HOUR }} animate={{ scale: isHeld ? 1.04 : 1 }} transition={MAKE_ROOM} className="absolute left-14 right-0 top-0 p-0.5">
          <span className={cn("flex h-full flex-col justify-center rounded-2xl border border-l-4 border-primary/50 border-l-primary bg-popover px-4 transition-shadow", isHeld && "shadow-2xl")}>
            <span className="font-semibold leading-tight text-text-primary">Carlos, corte</span>
            <span className="text-sm tabular-nums text-primary">{clock(at)}</span>
          </span>
        </motion.div>
      </div>
    </TouchSurface>
  );
}
