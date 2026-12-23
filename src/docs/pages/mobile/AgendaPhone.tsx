import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { AGENDA_LAYERS, anchorOf, PHONE, PHONE_EDGE_SRC, VIEW } from "./agendaLayers";

/** Lo que se queda armado o desarmado antes de cambiar. */
const HOLD_MS = 4200;
const MAX_SCALE = 0.72;
/** Con menos ancho, los nombres no caben al lado. */
const LABELS_MIN_WIDTH = 700;
/** Desarmado ocupa 874 de ancho sin escala. */
const OPEN_WIDTH = 874;
/** De frente se ve más grande que desarmado: ocupa menos. */
const FRONT_SCALE = 1.08;
const FRONT_SCALE_NARROW = 1.75;
/** Desarmado crece hacia arriba: se baja para quedar centrado. */
const OPEN_DROP = 164;
/** Dónde empiezan los nombres, a la derecha del centro. */
const LABELS_AT = 462;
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
  const scale = Math.min(MAX_SCALE, (width - 16) / OPEN_WIDTH);
  const front = scale * (hasLabels ? FRONT_SCALE : FRONT_SCALE_NARROW);
  const frontScale = Math.min(front, MAX_SCALE * FRONT_SCALE);
  const shift = hasLabels ? -80 : 0;
  return (
    <GlowCard className="relative overflow-hidden">
      <span aria-hidden className="absolute left-1/2 top-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(var(--primary)/0.3),transparent)]" />
      <div ref={box} className="relative" style={{ height: PHONE.height * frontScale + 96 }}>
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
                  ? `translate(${shift}px, ${OPEN_DROP * scale}px) scale(${scale}) rotateX(${VIEW.tilt}deg) rotateZ(-${VIEW.turn}deg)`
                  : `translate(0px, 0px) scale(${frontScale}) rotateX(0deg) rotateZ(0deg)`,
              }}
            >
              <span className={cn("absolute inset-0 rounded-full bg-foreground/40 blur-3xl transition-opacity duration-1000 dark:bg-primary/25", isOpen ? "opacity-100" : "opacity-40")} style={{ transform: "translateZ(-60px)" }} />
              {EDGE.map((depth) => (
                <img key={depth} src={PHONE_EDGE_SRC} alt="" width={PHONE.width} height={PHONE.height} className={LAYER} style={{ transform: `translateZ(-${depth}px)` }} />
              ))}
              {AGENDA_LAYERS.map((layer, index) => (
                <img key={layer.id} src={layer.src} alt="" width={PHONE.width} height={PHONE.height} className={cn(LAYER, MOVE)} style={{ transform: `translateZ(${isOpen ? layer.lift : index * 0.5}px)` }} />
              ))}
            </div>
            {hasLabels && (
              <ul className={cn("absolute left-1/2 top-1/2 transition-opacity motion-reduce:transition-none", isOpen ? "opacity-100 delay-700 duration-500" : "opacity-0 duration-200")}>
                {AGENDA_LAYERS.map((layer) => {
                  const anchor = anchorOf(layer);
                  const left = shift + anchor.x * scale + 6;
                  return (
                    <li key={layer.id} className="absolute flex -translate-y-1/2 items-center gap-3 whitespace-nowrap text-sm font-semibold text-text-primary" style={{ left, top: (anchor.y + OPEN_DROP) * scale }}>
                      <span aria-hidden className="h-px bg-primary" style={{ width: shift + LABELS_AT * scale - left }} />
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
