import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { FitToBox } from "../components/FitToBox";
import { MOBILE_LOOK_CLASS, usePlatformView } from "./platformViewState";
import "../pages/dos/dos.css";

/**
 * La misma pieza en la web y en la app, una al lado de la otra, con lo que cambia escrito dentro de
 * cada lado. Toma la línea de «Haz y evita» (`DosCompare`): se arrastra (o con las flechas) para darle
 * más sitio a un lado; cada lado se encoge entero (FitToBox) en vez de cortarse. La columna de la app
 * pinta el mismo JSX con las medidas de la app (`MOBILE_LOOK_CLASS`). Va primero la plataforma que
 * se está viendo.
 */
export interface PlatformAspect {
  id: string;
  label: string;
  web: { node: React.ReactNode; note: string };
  app: { node: React.ReactNode; note: string };
}

type Side = "web" | "app";

const SIDE_LABEL: Readonly<Record<Side, string>> = { web: "Web", app: "App · iOS y Android" };
/** Ni un lado ni el otro desaparecen del todo: siempre se ve qué se compara. */
const MIN = 18;
const MAX = 82;
const KEY_STEP = 8;
const clamp = (value: number) => Math.min(MAX, Math.max(MIN, value));

function Pane({ side, aspect, first }: { side: Side; aspect: PlatformAspect; first: boolean }) {
  const content = aspect[side];
  return (
    <div className={cn("relative flex min-w-0 flex-col bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]", first ? "bg-card/40" : "bg-muted/60")}>
      <span className={cn("m-4 mb-0 w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide", first ? "bg-primary/15 text-primary" : "bg-surface-subtle text-text-muted")}>
        {SIDE_LABEL[side]}
      </span>
      <div inert className={cn("flex flex-1 items-center justify-center px-5 py-6", side === "app" && MOBILE_LOOK_CLASS)}>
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
  const [split, setSplit] = React.useState(50);
  const [dragging, setDragging] = React.useState(false);
  const scene = React.useRef<HTMLDivElement>(null);
  const aspect = aspects[index] ?? aspects[0];
  if (!aspect) return null;

  const moveTo = (clientX: number) => {
    const box = scene.current?.getBoundingClientRect();
    if (box?.width) setSplit(clamp(((clientX - box.left) / box.width) * 100));
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowLeft: split - KEY_STEP, ArrowRight: split + KEY_STEP, Home: MIN, End: MAX };
    if (!(event.key in keys)) return;
    event.preventDefault();
    setSplit(clamp(keys[event.key]));
  };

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
      <div
        ref={scene}
        data-dragging={dragging || undefined}
        className="dos-compare dos-compare-platform"
        style={{ "--reveal": `${split}%`, gridTemplateColumns: `${split}fr ${100 - split}fr` } as React.CSSProperties}
      >
        <Pane side={sides[0]} aspect={aspect} first />
        <Pane side={sides[1]} aspect={aspect} first={false} />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Línea entre la web y la app"
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={Math.round(split)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
            moveTo(event.clientX);
          }}
          onPointerMove={(event) => dragging && moveTo(event.clientX)}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onDoubleClick={() => setSplit(50)}
          onKeyDown={onKeyDown}
          className="dos-compare-line"
        >
          <span aria-hidden className="dos-compare-handle">
            <ThemaIcon name="chevronLeft" className="size-3.5" />
            <ThemaIcon name="chevronRight" className="size-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
