import * as React from "react";
import { cn } from "@/lib/utils";
import { FitToBox } from "../components/FitToBox";
import { MOBILE_LOOK_CLASS, usePlatformView } from "./platformViewState";

/**
 * La misma pieza en la web y en la app, una al lado de la otra, con lo que cambia escrito dentro de
 * cada lado. Las pastillas de arriba eligen qué comparar. Cada lado se encoge entero (FitToBox) si no
 * cabe. La columna de la app pinta el mismo JSX con las medidas de la app (`MOBILE_LOOK_CLASS`). Va
 * primero la plataforma que se está viendo.
 */
export interface PlatformAspect {
  id: string;
  label: string;
  web: { node: React.ReactNode; note: string };
  app: { node: React.ReactNode; note: string };
  /** Mide en vivo el alto de la pieza en cada lado y lo pone en la etiqueta. */
  measure?: boolean;
}

/** Lo que se mide: el primer control que la app agranda. */
const MEASURED = ['[data-slot="button"]', '[data-slot="switch"]', '[data-slot="input-group"]', '[data-slot="select-trigger"]', '[data-slot="checkbox"]', '[data-slot="radio-group-item"]', '[data-slot="textarea"]', '[data-slot="toggle-group-item"]', '[data-slot="toggle"]', "input"].join(",");

function useMeasuredHeight(box: React.RefObject<HTMLDivElement | null>, active: boolean, key: string): number | null {
  const [measured, setMeasured] = React.useState<{ key: string; height: number } | null>(null);
  React.useLayoutEffect(() => {
    const target = active ? box.current?.querySelector<HTMLElement>(MEASURED) : null;
    if (!target) return;
    // El observador avisa al empezar y en cada cambio. offsetHeight no cuenta la escala de FitToBox:
    // es la medida real de la pieza.
    const observer = new ResizeObserver(() => setMeasured({ key, height: target.offsetHeight }));
    observer.observe(target);
    return () => observer.disconnect();
  }, [box, active, key]);
  // Una medida de otro aspecto no vale para este.
  return active && measured?.key === key ? measured.height : null;
}

type Side = "web" | "app";

const SIDE_LABEL: Readonly<Record<Side, string>> = { web: "Web", app: "App · iOS y Android" };

function Pane({ side, aspect, first }: { side: Side; aspect: PlatformAspect; first: boolean }) {
  const content = aspect[side];
  const box = React.useRef<HTMLDivElement>(null);
  const height = useMeasuredHeight(box, Boolean(aspect.measure), `${aspect.id}-${side}`);
  return (
    <div className={cn("relative flex h-full min-w-0 flex-col bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]", first ? "bg-card/40" : "bg-muted/60")}>
      <span className={cn("m-4 mb-0 w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide", first ? "bg-primary/15 text-primary" : "bg-surface-subtle text-text-muted")}>
        {SIDE_LABEL[side]}
        {height !== null && <span className="ml-2 font-mono normal-case tracking-normal">· alto {height} {side === "app" ? "pt" : "px"}</span>}
      </span>
      <div ref={box} inert className={cn("flex flex-1 items-center justify-center px-5 py-6", side === "app" && MOBILE_LOOK_CLASS)}>
        <FitToBox>
          <div key={aspect.id} className="dos-rise flex flex-wrap items-center justify-center gap-2">{content.node}</div>
        </FitToBox>
      </div>
      <p key={aspect.id} className="dos-rise mx-4 mb-4 text-sm text-text-secondary">{content.note}</p>
    </div>
  );
}

export function PlatformCompare({ aspects }: { aspects: readonly PlatformAspect[] }) {
  const { view } = usePlatformView();
  const sides: readonly [Side, Side] = view === "movil" ? ["app", "web"] : ["web", "app"];
  const [index, setIndex] = React.useState(0);
  const aspect = aspects[index] ?? aspects[0];
  if (!aspect) return null;

  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Qué comparar" className="flex flex-wrap gap-1.5">
        {aspects.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-all",
              i === index ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      {/* Mitad y mitad, con una línea quieta en medio; en pantalla chica, uno encima del otro. */}
      <div className="grid min-h-[20rem] overflow-hidden rounded-[1.75rem] border border-border/60 md:grid-cols-2">
        <Pane side={sides[0]} aspect={aspect} first />
        <div className="border-t border-border/60 md:border-l md:border-t-0">
          <Pane side={sides[1]} aspect={aspect} first={false} />
        </div>
      </div>
    </div>
  );
}
