import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { VAHO_STOPS } from "../../components/vahoLogoSvg";
import { clamp01, useSize, type Size } from "./vahoMotionMath";

/**
 * Lo que comparten los movimientos de la marca: una línea de tiempo que se reproduce o se lleva a
 * mano, la fila con escenario y tiempos (el mismo molde que «La entrada») y las piezas de humo.
 * Cada escena es una función del tiempo (0–1): por eso el deslizador puede pararla donde sea.
 */

/* ── Piezas SVG ─────────────────────────────────────────────────────────────────────── */

interface InkProps {
  id: string;
  /** Opacidad de la punta (la voluta): 0 es el logo final, que se apaga; 1, el trazo entero. */
  top?: number;
  /** Coordenadas del degradado, si el trazo no está en el lienzo de 64. */
  y1?: number;
  y2?: number;
}

/** El degradado de la marca, del vértice a la voluta. */
export function Ink({ id, top = 0, y1 = 54, y2 = 4 }: InkProps) {
  return (
    <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2} gradientUnits="userSpaceOnUse">
      {VAHO_STOPS.map((stop) => (
        <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} stopOpacity={stop.offset === 1 ? top : 1} />
      ))}
    </linearGradient>
  );
}

/** Humo: deforma lo que se le pone con ruido y lo desenfoca. Para hilos, estelas y bocanadas. */
export function SmokeFilter({ id, scale = 7, blur = 1.1, frequency = 0.09 }: { id: string; scale?: number; blur?: number; frequency?: number }) {
  return (
    <filter id={id} x="-100%" y="-100%" width="300%" height="300%">
      <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves={2} seed={3} result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      <feGaussianBlur stdDeviation={blur} />
    </filter>
  );
}

/** Vaho: nubes del color de la marca que llenan lo que se les ponga. Para el espejo empañado. */
export function FogFilter({ id, seed = 4, blur = 6 }: { id: string; seed?: number; blur?: number }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.009 0.014" numOctaves={3} seed={seed} result="noise" />
      <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.5" result="alpha" />
      <feFlood style={{ floodColor: "var(--color-brand-gradient-via)" }} result="tint" />
      <feComposite in="tint" in2="alpha" operator="in" />
      <feGaussianBlur stdDeviation={blur} />
    </filter>
  );
}

/* ── La línea de tiempo ─────────────────────────────────────────────────────────────── */

interface Timeline {
  /** Por dónde va, de 0 a 1. */
  t: number;
  play: () => void;
  /** Llevarla a mano a un punto. */
  hold: (next: number) => void;
}

function useTimeline(durationMs: number, startDone: boolean): Timeline {
  const [t, setT] = React.useState(startDone ? 1 : 0);
  const frame = React.useRef(0);
  const stop = React.useCallback(() => cancelAnimationFrame(frame.current), []);
  const play = React.useCallback(() => {
    stop();
    const start = performance.now();
    const tick = (now: number) => {
      const next = Math.min(1, (now - start) / durationMs);
      setT(next);
      if (next < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [durationMs, stop]);
  const hold = React.useCallback(
    (next: number) => {
      stop();
      setT(clamp01(next));
    },
    [stop]
  );
  React.useEffect(() => stop, [stop]);
  return { t, play, hold };
}

/* ── La fila ────────────────────────────────────────────────────────────────────────── */

export interface SceneProps extends Size {
  t: number;
}

export interface MotionBeat {
  /** Desde qué punto de la línea de tiempo (0–1) manda este tiempo. */
  from: number;
  title: string;
  time: string;
  body: string;
}

export interface VahoMotionRowProps {
  /** Nombre accesible del escenario. */
  label: string;
  durationMs: number;
  beats: readonly MotionBeat[];
  /** Cuándo usarlo: va debajo de los tiempos. */
  note: React.ReactNode;
  scene: React.ComponentType<SceneProps>;
}

const LABEL = "text-xs font-semibold uppercase tracking-wide text-text-muted";

/** Un movimiento con el molde de «La entrada»: escenario, Reproducir, «A mano» y sus tiempos. */
export function VahoMotionRow({ label, durationMs, beats, note, scene }: VahoMotionRowProps) {
  const reduced = useReducedMotion() ?? false;
  const { t, play, hold } = useTimeline(durationMs, reduced);
  const [stageRef, size] = useSize<HTMLDivElement>();
  const seen = React.useRef<HTMLDivElement | null>(null);

  // Arranca sola la primera vez que se ve entera en pantalla.
  React.useEffect(() => {
    const node = seen.current;
    if (!node || reduced || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: 0.6 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [play, reduced]);

  const activeIndex = beats.reduce((found, beat, index) => (t >= beat.from ? index : found), 0);
  const percent = Math.round(t * 100);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <div ref={seen}>
          <div ref={stageRef} role="img" aria-label={label} className="relative isolate h-[320px] overflow-hidden rounded-3xl border border-border/60 bg-background">
            {size.w > 0 && React.createElement(scene, { t, w: size.w, h: size.h })}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="outline" size="sm" onClick={play}>
            <ThemaIcon name="refresh" size="sm" />
            Reproducir
          </Button>
          <div className="flex min-w-[200px] flex-1 items-center gap-3">
            <span className={cn(LABEL, "whitespace-nowrap")}>A mano</span>
            <Slider min={0} max={100} step={1} value={[percent]} onValueChange={([next]) => hold(next / 100)} aria-label={`Llevar a mano: ${label}`} />
            <span className="w-10 text-right font-mono text-xs text-text-muted">{percent}%</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <ol className="flex flex-col gap-2">
          {beats.map((beat, index) => {
            const active = index === activeIndex;
            return (
              <li key={beat.title} className={cn("flex gap-4 rounded-2xl p-4 transition-colors duration-normal", active ? "bg-primary/10" : "opacity-70")}>
                <span className={cn("font-mono text-xs", active ? "text-primary" : "text-text-muted")}>0{index + 1}</span>
                <span>
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-semibold text-text-primary">{beat.title}</span>
                    <span className="font-mono text-xs text-text-muted">{beat.time}</span>
                  </span>
                  <span className="mt-1 block text-sm text-text-secondary">{beat.body}</span>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="text-sm text-text-secondary">{note}</p>
      </div>
    </div>
  );
}
