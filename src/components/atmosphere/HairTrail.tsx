import * as React from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/** Cada cuántos píxeles de recorrido del cursor cae un cabello. */
const SPAWN_EVERY_PX = 26;
const MAX_STRANDS = 60;
const MAX_DPR = 2;
/** Cuánto vive un cabello, en fotogramas (~1,8 s a 60 fps). */
const LIFE_FRAMES = 110;
const BRAND_SHARE = 0.5;

interface Strand {
  x: number;
  y: number;
  length: number;
  angle: number;
  spin: number;
  fallSpeed: number;
  drift: number;
  sway: number;
  curve: number;
  alpha: number;
  width: number;
  isBrand: boolean;
  age: number;
}

function readPalette() {
  const styles = getComputedStyle(document.documentElement);
  return { brand: styles.getPropertyValue("--primary").trim(), text: styles.getPropertyValue("--foreground").trim() };
}

/** Un cabello corto como los de la portada de acceso, nacido junto al cursor. */
function spawnStrand(x: number, y: number): Strand {
  return {
    x: x + (Math.random() - 0.5) * 18,
    y: y + (Math.random() - 0.5) * 18,
    length: 8 + Math.random() * 12,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.04,
    fallSpeed: 0.35 + Math.random() * 0.5,
    drift: (Math.random() - 0.5) * 0.4,
    sway: Math.random() * Math.PI * 2,
    curve: (Math.random() - 0.5) * 8,
    alpha: 0.22 + Math.random() * 0.3,
    width: 0.6 + Math.random() * 0.6,
    isBrand: Math.random() < BRAND_SHARE,
    age: 0,
  };
}

export interface HairTrailProps {
  className?: string;
}

/**
 * Cabellos que caen del cursor. Solo aparecen mientras el cursor se mueve: cada tramo de
 * recorrido suelta un cabello corto que cae, gira y se desvanece en menos de dos segundos.
 * Escucha el cursor en el contenedor (el contenido va encima y taparía el evento), se pausa
 * cuando no queda ninguno y con «reducir movimiento» no se monta. El contenedor debe ser
 * `relative`.
 */
export function HairTrail({ className }: HairTrailProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  React.useEffect(() => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const host = box?.closest("section") ?? box?.parentElement;
    if (!canvas || !box || !host || reducedMotion) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let strands: Strand[] = [];
    let palette = readPalette();
    let frame = 0;
    let isRunning = false;
    let last: { x: number; y: number } | null = null;
    let travelled = 0;

    const resize = () => {
      const rect = box.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      strands = strands
        .map((strand) => ({
          ...strand,
          age: strand.age + 1,
          sway: strand.sway + 0.03,
          y: strand.y + strand.fallSpeed,
          x: strand.x + strand.drift + Math.sin(strand.sway) * 0.3,
          angle: strand.angle + strand.spin,
        }))
        .filter((strand) => strand.age < LIFE_FRAMES);
      for (const strand of strands) {
        const life = strand.age / LIFE_FRAMES;
        const fade = Math.min(1, life * 8) * (1 - life);
        context.save();
        context.translate(strand.x, strand.y);
        context.rotate(strand.angle);
        context.beginPath();
        context.moveTo(-strand.length / 2, 0);
        context.quadraticCurveTo(0, strand.curve, strand.length / 2, 0);
        context.strokeStyle = `hsl(${strand.isBrand ? palette.brand : palette.text} / ${strand.alpha * fade})`;
        context.lineWidth = strand.width;
        context.lineCap = "round";
        context.stroke();
        context.restore();
      }
      if (strands.length > 0) {
        frame = requestAnimationFrame(draw);
      } else {
        isRunning = false;
      }
    };

    const wake = () => {
      if (isRunning || document.hidden) return;
      isRunning = true;
      frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (last) travelled += Math.hypot(point.x - last.x, point.y - last.y);
      last = point;
      if (travelled < SPAWN_EVERY_PX) return;
      travelled = 0;
      strands = [...strands.slice(-(MAX_STRANDS - 1)), spawnStrand(point.x, point.y)];
      wake();
    };
    const onLeave = () => {
      last = null;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(box);
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return <canvas ref={ref} aria-hidden data-slot="hair-trail" className={cn("pointer-events-none absolute inset-0 size-full", className)} />;
}
