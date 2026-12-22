import * as React from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { THRESHOLDS, releaseOutcome, type ThresholdScene } from "./gesturesData";

/**
 * Cuánto hay que mover: una ficha que se arrastra por una regla con las marcas de la app. Al soltar
 * dice qué pasaría, con la distancia y la velocidad medidas. Los tres botones hacen el mismo gesto
 * para quien no puede arrastrar.
 */
const OPTIONS = THRESHOLDS.map((scene) => ({ value: scene.id, label: scene.label }));
/** La velocidad se mide con lo último del recorrido, no con el promedio. */
const VELOCITY_WINDOW_MS = 80;
const THUMB = 48;

interface Release {
  distance: number;
  velocity: number;
}

export function ThresholdLab() {
  const [id, setId] = React.useState(THRESHOLDS[0].id);
  const scene = THRESHOLDS.find((item) => item.id === id) ?? THRESHOLDS[0];
  return (
    <GlowCard className="p-5 sm:p-6">
      <SegmentedControl ariaLabel="Qué se arrastra" size="sm" options={OPTIONS} value={id} onChange={setId} className="self-start" />
      <Track key={scene.id} scene={scene} />
    </GlowCard>
  );
}

function Track({ scene }: { scene: ThresholdScene }) {
  const reduced = useReducedMotion();
  const track = React.useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const drag = React.useRef<{ startX: number; pxPerPoint: number; samples: readonly { at: number; x: number }[] } | null>(null);
  const [distance, setDistance] = React.useState(0);
  const [release, setRelease] = React.useState<Release | null>(null);

  const pxPerPoint = () => ((track.current?.clientWidth ?? scene.length) - THUMB) / scene.length;
  const goHome = () => {
    animate(x, 0, reduced ? { duration: 0 } : { type: "spring", damping: 24, stiffness: 240 });
    setDistance(0);
  };
  const finish = (result: Release) => {
    setRelease(result);
    goHome();
  };
  const onPointerDown = (event: React.PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    x.stop();
    drag.current = { startX: event.clientX, pxPerPoint: pxPerPoint(), samples: [{ at: event.timeStamp, x: event.clientX }] };
    setRelease(null);
  };
  const onPointerMove = (event: React.PointerEvent) => {
    const current = drag.current;
    if (!current) return;
    const points = Math.min(scene.length, Math.max(0, (event.clientX - current.startX) / current.pxPerPoint));
    drag.current = { ...current, samples: [...current.samples.filter((s) => event.timeStamp - s.at < VELOCITY_WINDOW_MS), { at: event.timeStamp, x: event.clientX }] };
    x.set(points * current.pxPerPoint);
    setDistance(points);
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    const recent = current.samples.filter((s) => event.timeStamp - s.at < VELOCITY_WINDOW_MS);
    const first = recent[0];
    const elapsed = first ? Math.max(1, event.timeStamp - first.at) : 1;
    const velocity = first ? Math.max(0, ((event.clientX - first.x) / current.pxPerPoint / elapsed) * 1000) : 0;
    finish({ distance, velocity });
  };
  /** El mismo gesto, sin arrastrar. */
  const play = (result: Release) => {
    setRelease(null);
    setDistance(result.distance);
    animate(x, result.distance * pxPerPoint(), { duration: reduced ? 0 : result.velocity > 0 ? 0.12 : 0.6, ease: "easeOut", onComplete: () => finish(result) });
  };

  const outcome = release ? releaseOutcome(scene, release.distance, release.velocity) : null;
  const first = scene.marks[0];

  return (
    <div className="mt-6 flex flex-col gap-6">
      <div ref={track} className="relative h-28">
        <div className="absolute inset-x-0 top-8 h-12 rounded-full border border-border/60 bg-surface-subtle" />
        {scene.marks.map((mark) => {
          const reached = (outcome ? outcome.mark === mark : distance >= mark.at);
          return (
            <span key={mark.label} className="absolute top-0 flex h-24 -translate-x-1/2 flex-col items-center gap-1" style={{ left: `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${mark.at / scene.length})` }}>
              <span className={cn("whitespace-nowrap text-xs font-semibold transition-colors", reached ? "text-primary" : "text-text-secondary")}>{mark.label}</span>
              <span className={cn("w-0.5 flex-1 rounded-full transition-colors", reached ? "bg-primary" : "bg-border-strong")} />
              <span className="font-mono text-[11px] tabular-nums text-text-muted">{mark.at}</span>
            </span>
          );
        })}
        <motion.div
          style={{ x }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="absolute left-0 top-8 flex size-12 cursor-grab touch-none items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card active:cursor-grabbing"
        >
          <ThemaIcon name="arrowRight" size="sm" tone="inverse" />
        </motion.div>
      </div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div aria-live="polite" className="min-h-12 min-w-0 flex-1 basis-64">
          <p className="text-[15px] font-medium text-text-primary">{outcome ? outcome.text : "Arrastra la ficha y suéltala donde quieras."}</p>
          <p className="mt-1 text-sm tabular-nums text-text-muted">
            {release ? `${Math.round(release.distance)} pt a ${Math.round(release.velocity)} pt/s${outcome?.byFling ? ": llegó por rápido, no por lejos." : "."}` : `${Math.round(distance)} de ${scene.length} pt`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => play({ distance: first.at * 0.6, velocity: 0 })}>Quedarse corto</Button>
          <Button size="sm" variant="outline" onClick={() => play({ distance: scene.marks[scene.marks.length - 1].at + 8, velocity: 0 })}>Llegar lejos</Button>
          {scene.fling && <Button size="sm" variant="outline" onClick={() => play({ distance: first.at * 0.6, velocity: scene.fling!.velocity + 200 })}>Dar un tirón</Button>}
        </div>
      </div>
    </div>
  );
}
