import * as React from "react";
import { Vapor } from "@/components/atmosphere";
import { cn } from "@/lib/utils";
import { VahoLogo } from "../../components/VahoLogo";
import { SmokeMark } from "../dos/home/SmokeMark";
import type { HomeIntroPhase } from "../dos/home/useHomeIntro";

/** La nube que cuaja también se apaga antes del borde de su lienzo; la V, en el centro, queda entera. */
const SMOKE_FADE = "radial-gradient(closest-side, black 50%, transparent)";

export interface VahoIntroStageProps {
  phase: HomeIntroPhase;
  /** Cambia en cada repetición: el humo empieza de cero. */
  take: number;
  onFormed: () => void;
  /** Cuánto ha cuajado el humo (0–1) cuando se lleva a mano. */
  progress?: number;
  /** Alto del isotipo en px. */
  mark?: number;
  /** Lo que entra al final, con el humo de fondo. */
  children?: React.ReactNode;
  className?: string;
}

/**
 * La entrada de la portada, sin recuadro (el humo se dispersa y se mezcla con la página): el humo cuaja en la V, la V hace sitio, sale
 * «vaho» y entonces llegan el vapor de fondo y lo que venga debajo. Las fases las lleva quien lo
 * monta (`useHomeIntro` o un deslizador).
 */
export function VahoIntroStage({ phase, take, onFormed, progress, mark = 104, children, className }: VahoIntroStageProps) {
  const target = React.useRef<HTMLSpanElement>(null);
  const isDone = phase === "done";
  return (
    <div
      data-intro={phase}
      className={cn("relative isolate flex flex-col items-center justify-center gap-6 p-8 text-center", className)}
      style={{ "--mark": `min(${mark}px, 22vw)` } as React.CSSProperties}
    >
      <div aria-hidden className="pointer-events-none absolute -inset-x-4 -inset-y-16 lg:-inset-x-8 -z-10">
        <div className="home-vapor absolute inset-0">
          <Vapor shape="full" veil="soft" />
        </div>
        {!isDone && (
          <div className="home-smoke absolute inset-0" style={{ maskImage: SMOKE_FADE, WebkitMaskImage: SMOKE_FADE }}>
            <SmokeMark key={take} target={target} onFormed={onFormed} progress={progress} />
          </div>
        )}
      </div>
      <div className="home-lockup flex items-center" role="img" aria-label="Vaho">
        <span ref={target} className="home-mark">
          <VahoLogo className="size-full" />
        </span>
        <span aria-hidden className="home-name font-heading font-semibold lowercase text-text-primary">
          vaho
        </span>
      </div>
      {children && <div className={cn("flex flex-col items-center gap-6", isDone ? "dos-rise" : "opacity-0")}>{children}</div>}
    </div>
  );
}
