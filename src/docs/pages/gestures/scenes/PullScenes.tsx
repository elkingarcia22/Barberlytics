import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { galleryFor } from "@/mocks/media";
import { TouchSurface } from "./TouchSurface";
import { ORIGIN, useStage } from "./stageContext";

const SETTLE = { type: "spring", damping: 24, stiffness: 240 } as const;
const down = (to: number, ms: number) => [
  { to: { x: 0, y: to }, ms },
  { to: { x: 0, y: to }, ms: 250 },
];

/* ── Bajar una hoja ────────────────────────────────────────────────────────────────────── */

const SHEET = 176;
const DISMISS = 96;
const DISMISS_SPEED = 600;
const MIN_FLICK = 32;
const REOPEN_MS = 900;

export function SheetScene() {
  const { say } = useStage();
  const y = useMotionValue(0);
  const veil = useTransform(y, [0, SHEET], [0.45, 0]);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const settle = (to: number) => void animate(y, to, SETTLE);
  return (
    <TouchSurface
      scroll="none"
      demos={[
        { from: { x: 0, y: -20 }, path: down(60, 600), rest: 1100 },
        { from: { x: 0, y: -20 }, path: down(125, 800), rest: 2000 },
      ]}
      handlers={{
        reset: () => {
          window.clearTimeout(timer.current);
          settle(0);
        },
        onStart: () => {
          window.clearTimeout(timer.current);
          y.stop();
        },
        onMove: (moved) => {
          const next = Math.max(0, moved.y);
          y.set(next);
          if (next >= DISMISS) say(`${Math.round(next)} px. Suelta y se cierra.`, "En la web chica, cierra desde");
          else say(`${Math.round(next)} px. Aún vuelve arriba.`, next >= MIN_FLICK ? "Que baje al menos" : undefined);
        },
        onEnd: (moved, velocity) => {
          const isFlick = velocity.y >= DISMISS_SPEED && moved.y >= MIN_FLICK;
          if (moved.y < DISMISS && !isFlick) return settle(0);
          say("Se cerró.", moved.y < DISMISS ? "O un tirón de" : "En la web chica, cierra desde");
          settle(SHEET + 20);
          timer.current = window.setTimeout(() => settle(0), REOPEN_MS);
        },
      }}
    >
      <div className="relative h-64 w-56 overflow-hidden rounded-[2rem] border border-border bg-background shadow-card">
        <div aria-hidden className="space-y-3 p-6">
          {[60, 90, 75].map((width) => (
            <span key={width} className="block h-3 rounded-full bg-foreground/10" style={{ width: `${width}%` }} />
          ))}
        </div>
        <motion.span aria-hidden style={{ opacity: veil }} className="absolute inset-0 bg-black" />
        <motion.div style={{ y, height: SHEET + 40 }} className="absolute inset-x-0 -bottom-10 flex flex-col items-center gap-4 rounded-t-3xl border-t border-primary/40 bg-popover px-5 pt-3">
          <span aria-hidden className="h-1.5 w-10 rounded-full bg-foreground/30" />
          <span className="self-start font-heading text-lg font-bold text-text-primary">Cobrar cita</span>
          <span className="h-3 w-full rounded-full bg-foreground/10" />
          <span className="flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">Cobrar</span>
        </motion.div>
      </div>
    </TouchSurface>
  );
}

/* ── Ampliar una foto ──────────────────────────────────────────────────────────────────── */

const PHOTO = 230;
const DOUBLE_TAP = 2;
const MAX_ZOOM = 3;
const CLOSE_AT = 120;
const DOUBLE_TAP_MS = 320;
/** Con ratón no hay dos dedos: alejarse del centro separa el segundo, enfrente. */
const SPREAD_PT = 70;
const DECIDE_PT = 6;
const [PHOTO_URL] = galleryFor(0);

export function ZoomScene() {
  const { say } = useStage();
  const reduced = useReducedMotion();
  const scale = useMotionValue(1);
  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, CLOSE_AT * 1.6], [1, 0.25]);
  const [mode, setMode] = React.useState<"idle" | "pinch" | "close">("idle");
  const live = React.useRef({ mode: "idle" as typeof mode, base: 1, reach: 1, lastTap: 0, from: ORIGIN });
  const change = (next: typeof mode) => {
    live.current.mode = next;
    setMode(next);
  };
  const ease = { duration: reduced ? 0 : 0.2 };
  const zoom = (value: number) => {
    const next = Math.min(MAX_ZOOM, Math.max(1, value));
    scale.set(next);
    say(`${next.toLocaleString("es-CO", { maximumFractionDigits: 1 })}×`, next >= MAX_ZOOM ? "Máximo" : undefined);
  };
  return (
    <TouchSurface
      scroll="none"
      isMirrored={mode === "pinch"}
      demos={[
        { from: { x: 18, y: -18 }, path: [{ to: { x: 62, y: -62 }, ms: 1000 }, { to: { x: 62, y: -62 }, ms: 300 }, { to: ORIGIN, ms: 800 }], rest: 900 },
        { from: ORIGIN, path: [{ to: ORIGIN, ms: 90 }], rest: 130 },
        { from: ORIGIN, path: [{ to: ORIGIN, ms: 90 }], rest: 1300 },
        { from: ORIGIN, path: [{ to: ORIGIN, ms: 90 }], rest: 130 },
        { from: ORIGIN, path: [{ to: ORIGIN, ms: 90 }], rest: 900 },
        { from: ORIGIN, path: down(135, 800), rest: 1700 },
      ]}
      handlers={{
        reset: () => {
          change("idle");
          live.current = { mode: "idle", base: 1, reach: 1, lastTap: 0, from: ORIGIN };
          animate(scale, 1, ease);
          animate(y, 0, ease);
        },
        onStart: (at) => {
          change("idle");
          live.current.base = scale.get();
          live.current.reach = Math.hypot(at.x, at.y);
          live.current.from = at;
        },
        onMove: (moved) => {
          const far = Math.hypot(moved.x, moved.y);
          if (live.current.mode === "idle") {
            if (far < DECIDE_PT) return;
            change(moved.y > Math.abs(moved.x) * 1.8 && live.current.base <= 1 ? "close" : "pinch");
          }
          if (live.current.mode === "close") {
            y.set(Math.max(0, moved.y));
            return say(moved.y >= CLOSE_AT ? "Suelta y se cierra." : `${Math.round(Math.max(0, moved.y))} pt. Aún vuelve.`, moved.y >= CLOSE_AT ? "Cierra al bajar" : undefined);
          }
          const reach = Math.hypot(live.current.from.x + moved.x, live.current.from.y + moved.y);
          zoom(live.current.base + (reach - live.current.reach) / SPREAD_PT);
        },
        onPinch: (ratio) => {
          change("idle");
          zoom(live.current.base * ratio);
        },
        onEnd: (moved) => {
          const was = live.current.mode;
          change("idle");
          if (was === "close") {
            const isClosed = moved.y >= CLOSE_AT;
            if (isClosed) say("Se cerró y vuelve a abrirse.", "Cierra al bajar");
            else say("Vuelve a su sitio.", "Vuelve a su sitio en");
            return void (isClosed ? animate(y, [moved.y, 320, 0], { duration: reduced ? 0 : 1, times: [0, 0.35, 1] }) : animate(y, 0, ease));
          }
          if (was === "pinch") return;
          const now = performance.now();
          if (now - live.current.lastTap > DOUBLE_TAP_MS) {
            live.current.lastTap = now;
            return;
          }
          live.current.lastTap = 0;
          const next = scale.get() > 1.05 ? 1 : DOUBLE_TAP;
          animate(scale, next, ease);
          say(next === 1 ? "Otro doble toque la devuelve." : "Doble toque: al doble.", "Doble toque");
        },
      }}
    >
      <motion.div style={{ y, opacity, width: PHOTO, height: PHOTO }} className="overflow-hidden rounded-3xl border border-border bg-muted shadow-2xl">
        <motion.img src={PHOTO_URL} alt="" width={PHOTO} height={PHOTO} draggable={false} style={{ scale }} className="size-full object-cover" />
      </motion.div>
    </TouchSurface>
  );
}

/* ── Jalar para actualizar ─────────────────────────────────────────────────────────────── */

const PULL_AT = 64;
const RESIST = 0.55;
const LOAD_MS = 1200;

export function PullScene() {
  const { say } = useStage();
  const reduced = useReducedMotion();
  const y = useMotionValue(0);
  const turn = useTransform(y, [0, PULL_AT], [0, 270]);
  const show = useTransform(y, [8, PULL_AT * 0.7], [0, 1]);
  const [state, setState] = React.useState<"idle" | "ready" | "loading" | "fresh">("idle");
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const settle = (to: number) => void animate(y, to, SETTLE);
  return (
    <TouchSurface
      scroll="none"
      demos={[{ from: { x: 60, y: -50 }, path: down(130, 1000), rest: 3200 }]}
      handlers={{
        reset: () => {
          window.clearTimeout(timer.current);
          setState("idle");
          settle(0);
        },
        onStart: () => {
          window.clearTimeout(timer.current);
          y.stop();
          setState("idle");
        },
        onMove: (moved) => {
          const next = Math.max(0, moved.y * RESIST);
          y.set(next);
          setState(next >= PULL_AT ? "ready" : "idle");
          say(next >= PULL_AT ? "Suelta y se actualiza." : "Sigue bajando…", next >= PULL_AT ? "Quién lo pinta" : undefined);
        },
        onEnd: (moved) => {
          if (moved.y * RESIST < PULL_AT) return settle(0);
          setState("loading");
          settle(PULL_AT);
          say("Llega lo nuevo y lo de antes sigue a la vista.", "Quién lo pinta");
          timer.current = window.setTimeout(() => {
            setState("fresh");
            settle(0);
            say("Al día.");
          }, LOAD_MS);
        },
      }}
    >
      <div className="relative h-60 w-64 overflow-hidden rounded-3xl border border-border bg-background shadow-card">
        <motion.span aria-hidden style={{ opacity: show }} className="absolute inset-x-0 top-4 flex justify-center text-primary">
          <motion.span style={state === "loading" ? undefined : { rotate: turn }} animate={state === "loading" && !reduced ? { rotate: [270, 630] } : undefined} transition={state === "loading" ? { duration: 0.8, repeat: Infinity, ease: "linear" } : { duration: 0 }} className="block">
            <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" className="opacity-20" />
              <path d="M12 3a9 9 0 0 1 9 9" />
            </svg>
          </motion.span>
        </motion.span>
        <motion.div style={{ y }} className="absolute inset-0 grid content-start gap-3 rounded-t-3xl border-t border-border/60 bg-popover p-4">
          <span className={cn("flex h-14 items-center justify-between rounded-2xl border px-4 transition-colors duration-500", state === "fresh" ? "border-primary/60 bg-primary/15" : "border-border")}>
            <span className="font-semibold text-text-primary">Citas de hoy</span>
            <span className="font-heading text-xl font-bold tabular-nums text-primary">{state === "fresh" ? 13 : 12}</span>
          </span>
          {[0, 1].map((row) => (
            <span key={row} aria-hidden className="h-14 rounded-2xl border border-border/60" />
          ))}
        </motion.div>
      </div>
    </TouchSurface>
  );
}
