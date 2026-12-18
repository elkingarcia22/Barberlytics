import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { GrowthScene } from "./GrowthScene";
import { LOGO_GROWTH_MS } from "./growthTiming";
import { clamp01, useSize } from "./motionMath";

/** Cuánto del escenario tiene que verse para que arranque sola. */
const VISIBLE_SHARE = 0.5;

export interface LogoGrowthProps {
  /** La lleva a mano, de 0 a 1. Sin ella se reproduce sola una vez al entrar en pantalla. */
  progress?: number;
  durationMs?: number;
  /** Nombre accesible del escenario. */
  label?: string;
  /** El alto del escenario; por defecto `h-80`. */
  className?: string;
}

/**
 * «Crece»: unas barras suben, la tendencia remonta sobre ellas, se vuelve la flecha del logo y entra
 * el nombre. Ocupa el ancho de su contenedor. Con «reducir movimiento» enseña el logo terminado.
 */
export function LogoGrowth({ progress, durationMs = LOGO_GROWTH_MS, label = "Barberlytics", className }: LogoGrowthProps) {
  const reduced = useReducedMotion();
  const controlled = progress !== undefined;
  const [elapsed, setElapsed] = React.useState(0);
  const [measureRef, size] = useSize<HTMLDivElement>();
  const stageRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const node = stageRef.current;
    if (!node || controlled || reduced || typeof IntersectionObserver === "undefined") return;
    let frame = 0;
    const play = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const next = clamp01((now - start) / durationMs);
        setElapsed(next);
        if (next < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        play();
      },
      { threshold: VISIBLE_SHARE }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [controlled, durationMs, reduced]);

  const t = controlled ? clamp01(progress) : reduced ? 1 : elapsed;
  return (
    <div ref={stageRef} role="img" aria-label={label} data-slot="logo-growth" data-progress={t.toFixed(2)} className={cn("relative isolate h-80 w-full overflow-hidden", className)}>
      <div ref={measureRef} className="absolute inset-0">
        {size.w > 0 && <GrowthScene t={t} w={size.w} h={size.h} />}
      </div>
    </div>
  );
}
