import * as React from "react";
import { useKeyboardScroll } from "@/hooks/useKeyboardScroll";
import { cn } from "@/lib/utils";
import { FitToBox } from "../components/FitToBox";
import { MOBILE_LOOK_CLASS, usePlatformView } from "./platformViewState";

/**
 * La misma pieza en la web y en la app, viva en los dos lados: se toca, se escribe y se abre en cada uno
 * por su cuenta. Las pastillas de arriba eligen qué comparar. Van lado a lado mientras quepan; si la
 * pieza es ancha (`wide`) o habría que encogerla demasiado, una encima de la otra a todo el ancho. Lo muy alto se desplaza
 * dentro de su lado. Va
 * primero la plataforma que se está viendo. Sin notas debajo: lo que cambia se ve en la pieza y el detalle
 * escrito está en el acordeón de `PlatformDiff`.
 */
export interface PlatformAspect {
  id: string;
  label: string;
  web: React.ReactNode;
  app: React.ReactNode;
  /** Mide en vivo el alto de la pieza en cada lado y lo pone en la etiqueta. */
  measure?: boolean;
  /** Un tablero, una agenda, una matriz: siempre una encima de la otra (`needsFullWidth`). */
  wide?: boolean;
  /** Con la misma clave, el lado de la app no se vuelve a montar al cambiar de pastilla. */
  appKey?: string;
}

/** Por debajo de esta escala la pieza deja de leerse a media columna: se apilan. */
const MIN_SIDE_SCALE = 0.85;

/**
 * El mismo JSX está dos veces (y otra más arriba, en «Pruébalo»), así que sus `id` se repiten y una etiqueta
 * activaría el campo de la primera copia. Aquí la etiqueta va al campo de su propio lado.
 */
function keepLabelInside(event: React.MouseEvent<HTMLDivElement>) {
  const label = (event.target as Element).closest<HTMLLabelElement>("label[for]");
  if (!label || !event.currentTarget.contains(label)) return;
  const own = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[id]")).find((node) => node.id === label.htmlFor);
  if (!own || own === label.control || own.contains(event.target as Element)) return;
  event.preventDefault();
  own.focus();
  // Fuera del evento en curso: React no atiende el cambio de un campo controlado a mitad de otro clic.
  window.setTimeout(() => own.click());
}

/** Lo que se mide: el primer control que la app agranda. */
const MEASURED = ['[data-slot="button"]', '[data-slot="switch"]', '[data-slot="input-group"]', '[data-slot="select-trigger"]', '[data-slot="checkbox"]', '[data-slot="radio-group-item"]', '[data-slot="textarea"]', '[data-slot="toggle-group-item"]', '[data-slot="toggle"]', 'input:not([type="range"])'].join(",");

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

/** Contra qué se compara la web: la app o, si la pieza no está allí, la misma web en pantalla chica. */
export type OtherSide = "App" | "Responsive";

interface PaneProps {
  side: Side;
  label: string;
  unit: "pt" | "px";
  aspect: PlatformAspect;
  first: boolean;
  stacked: boolean;
  onScale: (scale: number) => void;
}

function Pane({ side, label, unit, aspect, first, stacked, onScale }: PaneProps) {
  const box = React.useRef<HTMLDivElement>(null);
  const scroller = useKeyboardScroll();
  const setBox = React.useCallback((element: HTMLDivElement | null) => {
    box.current = element;
    return scroller(element);
  }, [scroller]);
  const height = useMeasuredHeight(box, Boolean(aspect.measure), `${aspect.id}-${side}`);
  return (
    <section
      aria-label={label}
      className={cn("flex h-full min-w-0 flex-col bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:16px_16px]", first ? "bg-card/40" : "bg-muted/60")}
    >
      <span className={cn("m-4 mb-0 w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide", first ? "bg-primary/15 text-primary" : "bg-surface-subtle text-text-muted")}>
        {label}
        {height !== null && height > 0 && <span className="ml-2 font-mono normal-case tracking-normal"><span className="sr-only">alto </span>{height} {unit}</span>}
      </span>
      <div ref={setBox} onClickCapture={keepLabelInside} className={cn("flex flex-1 justify-center overflow-y-auto px-5 py-6 [align-items:safe_center]", stacked ? "max-h-[22rem]" : "max-h-[36rem]", side === "app" && MOBILE_LOOK_CLASS)}>
        {/* Un texto con «…» se queda como es: ensanchar la pieza para enseñarlo la dejaba diminuta. */}
        <FitToBox key={(side === "app" && aspect.appKey) || aspect.id} onScale={onScale} widen={false}>
          {/* A todo el ancho: una barra o un campo que se estira no tiene ancho propio y desaparecería. */}
          <div className="dos-rise flex w-full min-w-0 flex-wrap items-center gap-2 [justify-content:safe_center]">{aspect[side]}</div>
        </FitToBox>
      </div>
    </section>
  );
}

export function PlatformCompare({ aspects, other = "App" }: { aspects: readonly PlatformAspect[]; other?: OtherSide }) {
  const { view } = usePlatformView();
  const sides: readonly [Side, Side] = view === "movil" ? ["app", "web"] : ["web", "app"];
  const [index, setIndex] = React.useState(0);
  // Los aspectos que no cupieron lado a lado. Se quedan apilados (si volvieran, bailarían) hasta
  // que cambia el ancho de la ventana.
  const [tooWide, setTooWide] = React.useState<ReadonlySet<string>>(() => new Set());
  React.useEffect(() => {
    const retry = () => setTooWide((prev) => (prev.size ? new Set() : prev));
    window.addEventListener("resize", retry);
    return () => window.removeEventListener("resize", retry);
  }, []);
  // Con la pieza ya en uso no se reacomoda nada bajo la mano.
  const inUse = React.useRef(false);
  const aspect = aspects[index] ?? aspects[0];
  if (!aspect) return null;

  const stacked = Boolean(aspect.wide) || tooWide.has(aspect.id);
  const onScale = (scale: number) => {
    if (stacked || inUse.current || scale >= MIN_SIDE_SCALE) return;
    setTooWide((prev) => (prev.has(aspect.id) ? prev : new Set([...prev, aspect.id])));
  };
  const paneOf = (side: Side) => ({ side, label: side === "web" ? "Web" : other, unit: side === "app" && other === "App" ? ("pt" as const) : ("px" as const), aspect, stacked });
  const markInUse = () => {
    inUse.current = true;
  };
  const choose = (next: number) => {
    inUse.current = false;
    setIndex(next);
  };

  return (
    <div className="flex flex-col gap-4">
      {aspects.length > 1 && <div role="radiogroup" aria-label="Qué comparar" className="flex flex-wrap gap-1.5">
        {aspects.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={i === index}
            onClick={() => choose(i)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition",
              i === index ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>}
      {/* Mitad y mitad mientras cada lado tenga 18rem: manda el sitio que hay, no la ventana. */}
      <div
        data-layout={stacked ? "stacked" : "side"}
        onPointerDownCapture={markInUse}
        onKeyDownCapture={markInUse}
        className={cn("grid overflow-hidden rounded-[1.75rem] border border-border/60", stacked ? "grid-cols-1" : "grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]")}
      >
        <Pane {...paneOf(sides[0])} onScale={onScale} first />
        {/* La línea es una sombra: queda arriba o a la izquierda, según caigan los lados. */}
        <div className="min-w-0 shadow-[0_0_0_1px_hsl(var(--border)/0.6)]">
          <Pane {...paneOf(sides[1])} onScale={onScale} first={false} />
        </div>
      </div>
    </div>
  );
}
