import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { AGENDA_LAYERS, anchorOf, OPEN, PHONE, PHONE_EDGE_SRC, VIEW } from "./agendaLayers";

/** Lo que se queda armado o desarmado antes de cambiar. */
const HOLD_MS = 4200;
const MAX_SCALE = 0.68;
const FRONT_SCALE = 0.8;
/** Con menos ancho, los nombres no caben al lado. */
const LABELS_MIN_WIDTH = 700;
/** Lo que se corre a la izquierda para dejarles sitio. */
const LABELS_ROOM = 84;
const LABEL_LINE = 44;
/** El aire de arriba y de abajo, con el botón. */
const STAGE_AIR = 104;
/** El grueso del celular, en láminas. */
const EDGE = [3, 6, 9, 12, 15, 18, 21, 24] as const;
const MOVE = "transition-transform duration-1000 ease-in-out motion-reduce:transition-none";
const LAYER = "absolute inset-0 size-full max-w-none select-none";

/** Mide el ancho, avisa si está a la vista y se arma y desarma solo hasta que alguien lo toca. */
function useAssembly(box: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = React.useState(0);
  const [isOpen, setIsOpen] = React.useState(false);
  const [isAuto, setIsAuto] = React.useState(true);
  const [isSeen, setIsSeen] = React.useState(false);
  React.useEffect(() => {
    const node = box.current;
    if (!node) return;
    const size = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    const seen = new IntersectionObserver(([entry]) => setIsSeen(entry.isIntersecting), { threshold: 0.35 });
    size.observe(node);
    seen.observe(node);
    return () => {
      size.disconnect();
      seen.disconnect();
    };
  }, [box]);
  React.useEffect(() => {
    if (!isAuto || !isSeen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setIsOpen((open) => !open), isOpen ? HOLD_MS : HOLD_MS / 2);
    return () => window.clearTimeout(timer);
  }, [isAuto, isSeen, isOpen]);
  const toggle = () => {
    setIsAuto(false);
    setIsOpen((open) => !open);
  };
  return { width, isOpen, toggle };
}

/** Un celular negro con la agenda real de un barbero, que se desarma por capas y se vuelve a armar. */
export function AgendaPhone() {
  const box = React.useRef<HTMLDivElement>(null);
  const { width, isOpen, toggle } = useAssembly(box);
  const hasLabels = width >= LABELS_MIN_WIDTH;
  const scale = Math.min(MAX_SCALE, (width - 24) / OPEN.width);
  const frontScale = Math.min(FRONT_SCALE, (width - 48) / PHONE.width, scale * 1.9);
  const shift = hasLabels ? -LABELS_ROOM : 0;
  const drop = OPEN.drop * scale;
  return (
    <GlowCard className="relative overflow-hidden">
      <span aria-hidden className="absolute left-1/2 top-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(var(--primary)/0.3),transparent)]" />
      <div ref={box} className="relative" style={{ height: Math.max(PHONE.height * frontScale, OPEN.height * scale) + STAGE_AIR }}>
        {width > 0 && (
          <>
            <div
              role="img"
              aria-label="La agenda de Andrés Beltrán en un celular: el día arriba, sus citas por hora y las pestañas abajo."
              className={cn("absolute left-1/2 top-1/2 [transform-style:preserve-3d]", MOVE)}
              style={{
                width: PHONE.width,
                height: PHONE.height,
                marginLeft: -PHONE.width / 2,
                marginTop: -PHONE.height / 2,
                transform: isOpen
                  ? `translate(${shift}px, ${drop}px) scale(${scale}) rotateX(${VIEW.tilt}deg) rotateZ(-${VIEW.turn}deg)`
                  : `translate(0px, 0px) scale(${frontScale}) rotateX(0deg) rotateZ(0deg)`,
              }}
            >
              <span className={cn("absolute inset-0 rounded-full bg-foreground/40 blur-3xl transition-opacity duration-1000 dark:bg-primary/25", isOpen ? "opacity-100" : "opacity-40")} style={{ transform: "translateZ(-60px)" }} />
              {EDGE.map((depth) => (
                <img key={depth} src={PHONE_EDGE_SRC} alt="" width={PHONE.width} height={PHONE.height} className={LAYER} style={{ transform: `translateZ(-${depth}px)` }} />
              ))}
              {AGENDA_LAYERS.map((layer, index) => (
                <div key={layer.id} className={cn(LAYER, MOVE)} style={{ transform: `translateZ(${isOpen ? layer.lift : index * 0.5}px)` }}>
                  {/* La lámina entera, en vidrio oscuro: sin ella, los trozos sueltos parecen mirados desde ángulos distintos. */}
                  {layer.lift > 0 && (
                    <span className={cn("absolute inset-3 overflow-hidden rounded-[46px] transition-opacity duration-700 motion-reduce:transition-none", isOpen ? "opacity-100" : "opacity-0")}>
                      <img src={PHONE_EDGE_SRC} alt="" className="absolute inset-0 size-full scale-110 opacity-80 dark:opacity-30" />
                      <span className="absolute inset-0 rounded-[46px] border-2 border-primary/50" />
                    </span>
                  )}
                  <img src={layer.src} alt="" width={PHONE.width} height={PHONE.height} className={LAYER} />
                </div>
              ))}
            </div>
            {hasLabels && (
              <ul className={cn("absolute left-1/2 top-1/2 transition-opacity motion-reduce:transition-none", isOpen ? "opacity-100 delay-700 duration-500" : "opacity-0 duration-200")}>
                {AGENDA_LAYERS.map((layer) => {
                  const anchor = anchorOf(layer);
                  const left = shift + anchor.x * scale + 8;
                  return (
                    <li key={layer.id} className="absolute flex -translate-y-1/2 items-center gap-3 whitespace-nowrap text-sm font-semibold text-text-primary" style={{ left, top: anchor.y * scale + drop }}>
                      <span aria-hidden className="h-px bg-primary" style={{ width: LABEL_LINE }} />
                      {layer.label}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
        <Button variant="outline" size="sm" className="absolute bottom-4 right-4" onClick={toggle}>
          {isOpen ? "Armar" : "Desarmar"}
        </Button>
      </div>
    </GlowCard>
  );
}
