import * as React from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { BarberGlyph } from "../BarberGlyph";
import { ClipperPiece } from "../pieces/ClipperPiece";
import { RotatingSeal } from "../RotatingSeal";

/**
 * Las piezas del oficio puestas a trabajar: seis movimientos para transiciones y acciones (cambiar
 * de pantalla, pasar al siguiente paso, borrar, cargar, guardar y ordenar). Todos comparten el
 * mismo ciclo, así cada uno aparece, hace su gesto y se va sin saltos.
 */

const CYCLE_S = 3.6;
const loop = (times: number[]) => ({ duration: CYCLE_S, times, repeat: Infinity, repeatDelay: 0.5, ease: "easeInOut" as const });
/** Entra y sale con el ciclo: tapa el salto de volver a empezar. */
const FADE = { opacity: [0, 1, 1, 0] };
const FADE_LOOP = loop([0, 0.08, 0.9, 1]);
const BAR = "h-2 rounded-full bg-foreground/15";
const POLE_STRIPES =
  "repeating-linear-gradient(-45deg, var(--color-brand-gradient-via) 0 10px, hsl(var(--foreground)) 10px 20px, hsl(var(--background)) 20px 30px)";

function Stage({ still, className, children }: { still: boolean; className?: string; children: React.ReactNode }) {
  return (
    <motion.div aria-hidden className={cn("relative h-[130px] w-[220px]", className)} animate={still ? undefined : FADE} transition={FADE_LOOP}>
      {children}
    </motion.div>
  );
}

function Screen({ tone, className }: { tone: "plain" | "brand"; className?: string }) {
  return (
    <div className={cn("absolute inset-0 flex flex-col gap-2.5 rounded-2xl border border-border/60 p-4", tone === "brand" ? "bg-primary/15" : "bg-surface-muted", className)}>
      <span className={cn("h-3 w-16 rounded-full", tone === "brand" ? "bg-primary" : "bg-foreground/30")} />
      <span className={cn(BAR, "w-full")} />
      <span className={cn(BAR, "w-4/5")} />
      <span className={cn(BAR, "w-3/5")} />
    </div>
  );
}

/** Cambio de pantalla: las franjas del poste barren y dejan la pantalla siguiente. */
function PoleWipe({ still }: { still: boolean }) {
  const times = [0, 0.15, 0.55, 1];
  return (
    <Stage still={still} className="overflow-hidden rounded-2xl">
      <Screen tone="plain" />
      <motion.div className="absolute inset-0" initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={still ? undefined : { clipPath: ["inset(0% 100% 0% 0%)", "inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"] }} transition={loop(times)}>
        <Screen tone="brand" />
      </motion.div>
      <motion.div className="absolute inset-y-0 left-0 w-16 -skew-x-12" style={{ backgroundImage: POLE_STRIPES }} initial={{ x: -90 }} animate={still ? undefined : { x: [-90, -90, 250, 250] }} transition={loop(times)} />
    </Stage>
  );
}

/** Siguiente paso: la tijera corta la tarjeta, las dos mitades se apartan y aparece lo que sigue. */
function ScissorCut({ still }: { still: boolean }) {
  const part = [0, 0.45, 0.65, 1];
  const half = "absolute inset-x-0 flex h-1/2 flex-col justify-center gap-2 border border-border/60 bg-surface-muted px-4";
  return (
    <Stage still={still}>
      <motion.div className="absolute inset-0 flex items-center justify-center gap-2 rounded-2xl bg-primary/15 text-sm font-semibold text-primary" initial={{ opacity: 0, scale: 0.9 }} animate={still ? undefined : { opacity: [0, 0, 1, 1], scale: [0.9, 0.9, 1, 1] }} transition={loop(part)}>
        <ThemaIcon name="check" size="sm" />
        Paso 2
      </motion.div>
      <motion.div className={cn(half, "top-0 rounded-t-2xl border-b-0")} animate={still ? undefined : { y: [0, 0, -26, -26], rotate: [0, 0, -5, -5], opacity: [1, 1, 0, 0] }} transition={loop(part)}>
        <span className="h-3 w-16 rounded-full bg-foreground/30" />
        <span className={cn(BAR, "w-4/5")} />
      </motion.div>
      <motion.div className={cn(half, "bottom-0 rounded-b-2xl border-t-0")} animate={still ? undefined : { y: [0, 0, 26, 26], rotate: [0, 0, 5, 5], opacity: [1, 1, 0, 0] }} transition={loop(part)}>
        <span className={cn(BAR, "w-full")} />
        <span className={cn(BAR, "w-3/5")} />
      </motion.div>
      <motion.div className="absolute inset-x-0 top-1/2 border-t border-dashed border-primary" initial={{ clipPath: "inset(0% 100% 0% 0%)" }} animate={still ? undefined : { clipPath: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)"], opacity: [1, 1, 0] }} transition={loop([0.05, 0.45, 0.55])} />
      <motion.span className="absolute left-0 top-1/2 -mt-2.5 text-primary" initial={{ x: -24 }} animate={still ? undefined : { x: [-24, 226, 226], opacity: [1, 1, 0] }} transition={loop([0.05, 0.45, 0.55])}>
        <ThemaIcon name="scissors" size="md" />
      </motion.span>
    </Stage>
  );
}

function Row({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-9 items-center gap-3 rounded-xl border border-border/60 bg-surface-muted px-3", className)}>
      <span className="size-4 shrink-0 rounded-full bg-foreground/30" />
      <span className={cn(BAR, "flex-1")} />
    </div>
  );
}

/** Borrar: la navaja pasa por la fila, se la lleva y las de abajo suben. */
function RazorSwipe({ still }: { still: boolean }) {
  const shave = [0, 0.15, 0.55, 1];
  return (
    <Stage still={still} className="flex flex-col gap-2">
      <Row />
      <motion.div animate={still ? undefined : { clipPath: ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 0%)", "inset(0% 0% 0% 100%)", "inset(0% 0% 0% 100%)"] }} transition={loop(shave)}>
        <Row className="border-destructive/50 bg-destructive/10" />
      </motion.div>
      <motion.div animate={still ? undefined : { y: [0, 0, -44, -44] }} transition={loop([0, 0.55, 0.72, 1])}>
        <Row />
      </motion.div>
      <motion.div className="absolute left-0 top-[26px]" initial={{ x: -70 }} animate={still ? undefined : { x: [-70, -70, 150, 150], rotate: [-8, -8, 4, 4], opacity: [1, 1, 1, 0] }} transition={loop([0, 0.15, 0.55, 0.62])}>
        <BarberGlyph kind="razor" className="w-24" />
      </motion.div>
    </Stage>
  );
}

const STRANDS = Array.from({ length: 14 }, (_, index) => 12 + index * 15);
const CLIPPER = { from: -80, to: 200, blade: 68, until: 0.7 };

/** Cargar: la máquina avanza y deja el pelo parejo; lo cortado es lo que ya cargó. */
function ClipperProgress({ still }: { still: boolean }) {
  return (
    <Stage still={still}>
      <div className="absolute inset-x-0 bottom-5 h-0.5 rounded-full bg-foreground/20" />
      {STRANDS.map((x) => {
        const at = Math.min(0.94, Math.max(0.02, ((x - CLIPPER.from - CLIPPER.blade) / (CLIPPER.to - CLIPPER.from)) * CLIPPER.until));
        return (
          <motion.span
            key={x}
            className="absolute bottom-[22px] h-12 w-1 origin-bottom rounded-full bg-primary/70"
            style={{ left: x }}
            animate={still ? undefined : { scaleY: [1, 1, 0.28, 0.28] }}
            transition={{ ...loop([0, at, at + 0.04, 1]), ease: "linear" }}
          />
        );
      })}
      <motion.div className="absolute left-0 top-[52px]" style={{ scale: 0.4, originX: 0, originY: 0 }} initial={{ x: CLIPPER.from }} animate={still ? undefined : { x: [CLIPPER.from, CLIPPER.to, CLIPPER.to] }} transition={{ ...loop([0, CLIPPER.until, 1]), ease: "linear" }}>
        <ClipperPiece still={still} />
      </motion.div>
    </Stage>
  );
}

/** Guardar: el sello cae, marca y suelta una onda. */
function SealStamp({ still }: { still: boolean }) {
  return (
    <Stage still={still} className="flex items-center justify-center">
      <motion.span className="absolute size-28 rounded-full border-2 border-primary" initial={{ opacity: 0 }} animate={still ? undefined : { scale: [1, 1, 1.7, 1.7], opacity: [0, 0.7, 0, 0] }} transition={loop([0, 0.22, 0.5, 1])} />
      <motion.div animate={still ? undefined : { scale: [2, 0.94, 1, 1], rotate: [-24, 0, 0, 0], opacity: [0, 1, 1, 1] }} transition={loop([0, 0.2, 0.28, 1])}>
        <RotatingSeal size={120} />
      </motion.div>
    </Stage>
  );
}

const MESSY = [-30, 18, -14, 32, -22, 12, -34, 24, -10, 28, -18];

/** Ordenar: el peine pasa y los mechones quedan derechos. */
function CombSort({ still }: { still: boolean }) {
  return (
    <Stage still={still}>
      <div className="absolute inset-x-3 top-12 flex justify-between">
        {MESSY.map((angle, index) => {
          const at = 0.14 + (index / (MESSY.length - 1)) * 0.46;
          return <motion.span key={index} className="h-16 w-1 origin-top rounded-full bg-primary/70" initial={{ rotate: angle }} animate={still ? undefined : { rotate: [angle, angle, 0, 0] }} transition={loop([0, at, at + 0.08, 1])} />;
        })}
      </div>
      <motion.div className="absolute left-0 top-3" initial={{ x: -110 }} animate={still ? undefined : { x: [-110, -110, 200, 200], opacity: [1, 1, 1, 0] }} transition={{ ...loop([0, 0.08, 0.7, 0.76]), ease: "linear" }}>
        <BarberGlyph kind="comb" className="w-28" />
      </motion.div>
    </Stage>
  );
}

export type BarberSceneKind = "pole-wipe" | "scissor-cut" | "razor-swipe" | "clipper-pass" | "seal-stamp" | "comb-sort";

const SCENES: Record<BarberSceneKind, React.ComponentType<{ still: boolean }>> = {
  "pole-wipe": PoleWipe,
  "scissor-cut": ScissorCut,
  "razor-swipe": RazorSwipe,
  "clipper-pass": ClipperProgress,
  "seal-stamp": SealStamp,
  "comb-sort": CombSort,
};

export interface BarberSceneProps {
  /** Qué acción se cuenta. */
  kind: BarberSceneKind;
  /** Con `false` la escena se queda quieta. */
  animated?: boolean;
  className?: string;
}

/**
 * Una acción de la app contada con una herramienta del oficio, en un cuadro de 220 × 130 que se
 * repite: la navaja borra, el peine ordena, el sello guarda. Es una ilustración, no la transición
 * de una pantalla real. Decorativa; con «reducir movimiento» se queda quieta.
 */
export function BarberScene({ kind, animated = true, className }: BarberSceneProps) {
  const reduced = useReducedMotion();
  const Scene = SCENES[kind];
  return (
    <div aria-hidden data-slot="barber-scene" data-kind={kind} className={cn("pointer-events-none w-fit text-text-primary", className)}>
      <Scene still={reduced || !animated} />
    </div>
  );
}
