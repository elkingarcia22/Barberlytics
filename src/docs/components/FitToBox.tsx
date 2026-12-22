import * as React from "react";
import { cn } from "@/lib/utils";
import { FitContext } from "./fitContext";

interface Fit {
  scale: number;
  /** El ancho natural de la pieza cuando no cabe; 0 si cabe. */
  width: number;
  height: number;
}

const FITS: Fit = { scale: 1, width: 0, height: 0 };
/** Solo cuenta lo que esconde un scroll propio; lo que desborda a propósito (un carrusel) no. */
const SCROLLS = /auto|scroll/;
const MIN_WHOLE_SCALE = 0.45;
/** Cuánto más ancha que la caja puede pintarse una pieza que corta su texto (y cuánto crece cada vez). */
const MAX_GROW = 1.4;
const GROW_STEP = 1.2;

/** ¿Alguna línea de la pieza sale cortada con «…», o lo escrito no cabe en su campo? */
function hasClippedText(root: HTMLElement): boolean {
  return Array.from(root.querySelectorAll<HTMLElement>("*")).some((node) => node.scrollWidth > node.clientWidth + 1 && (node.tagName === "INPUT" || getComputedStyle(node).textOverflow === "ellipsis"));
}

/**
 * Encoge la pieza para que quepa entera en su caja, sin cortarla: mide lo que ocupa a su tamaño
 * natural y la escala (solo hacia abajo) por ancho y, si se le da `maxHeight`, también por alto.
 * Es la miniatura de Tipos y de Casos: un selector de color o una escala de títulos se ven completos,
 * más pequeños, en vez de salir recortados por el borde.
 *
 * La pieza ocupa el ancho de la caja, así el texto se reparte y lo que va a `w-full` la llena;
 * solo lo que de verdad no cabe (y desborda) se encoge.
 */
interface FitToBoxProps {
  children: React.ReactNode;
  maxHeight?: number;
  className?: string;
  /** Avisa de la escala medida: quien la contiene puede darle más sitio si queda muy pequeña. */
  onScale?: (scale: number) => void;
  /** `false`: solo encoge lo que desborda; el texto cortado con «…» se queda como está. */
  widen?: boolean;
}

export function FitToBox({ children, maxHeight, className, onScale, widen = true }: FitToBoxProps) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const [fit, setFit] = React.useState<Fit>(FITS);
  // Una lista o una tarjeta que se estira al ancho de la caja corta sus textos en vez de encogerse:
  // se le da más ancho para pintarse (hasta MAX_GROW) y la escala la devuelve a la caja.
  const [layoutWidth, setLayoutWidth] = React.useState(0);
  const onScaleRef = React.useRef(onScale);
  React.useLayoutEffect(() => {
    onScaleRef.current = onScale;
  });

  React.useLayoutEffect(() => {
    const box = outer.current;
    const piece = inner.current;
    if (!box || !piece) return;
    const measure = () => {
      const available = box.clientWidth;
      if (!available) return;
      // El texto se reparte en el ancho disponible; lo que sigue sin caber (un selector de ancho fijo,
      // una tabla) desborda, y scrollWidth lo cuenta. offsetHeight no cuenta la escala.
      // Una tabla o un carrusel traen su propio scroll: lo que esconden también cuenta, así la
      // miniatura se encoge entera en vez de salir con barra de desplazamiento.
      // Se mide siempre desde el mismo punto (la pieza al ancho de la caja), no desde el ancho que
      // ya se le dio: si no, una pieza con scroll propio dentro de un ancho fijo crecería sin parar.
      const saved = { width: piece.style.width, transform: piece.style.transform };
      piece.style.width = `${available}px`;
      piece.style.transform = "none";
      const hidden = Array.from(piece.querySelectorAll<HTMLElement>("*")).reduce((most, node) => {
        if (!SCROLLS.test(getComputedStyle(node).overflowX)) return most;
        return Math.max(most, node.scrollWidth - node.clientWidth);
      }, 0);
      const natural = piece.scrollWidth;
      const base = piece.clientWidth;
      const clipped = widen && hidden === 0 && hasClippedText(piece);
      const height = piece.offsetHeight;
      const fitFor = (w: number) => Math.min(1, available / Math.max(w, 1), maxHeight ? maxHeight / Math.max(height, 1) : 1);
      // Si enseñarlo todo la dejaría diminuta (una tira de días, un heatmap), la pieza conserva su scroll.
      piece.style.width = saved.width;
      piece.style.transform = saved.transform;
      const whole = Math.max(natural, base + hidden);
      const width = fitFor(whole) >= MIN_WHOLE_SCALE ? whole : natural;
      const scale = fitFor(width);
      const room = available * MAX_GROW;
      // Solo piezas fluidas (sin scroll propio): una rejilla o una tabla ya cuentan su ancho.
      if (clipped && base < room - 1) {
        setLayoutWidth(Math.min(room, base * GROW_STEP));
      }
      const next = scale < 1 ? { scale, width, height } : FITS;
      setFit((prev) => (prev.scale === next.scale && prev.width === next.width && prev.height === next.height ? prev : next));
      onScaleRef.current?.(scale);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(piece);
    return () => observer.disconnect();
  }, [maxHeight, widen]);

  const shrunk = fit.scale < 1;
  return (
    <div ref={outer} className={cn("flex w-full min-w-0 justify-center", className)} style={shrunk ? { height: fit.height * fit.scale } : undefined}>
      <div
        ref={inner}
        // «self-start»: si se estirara al alto ya encogido de la caja, cada medida saldría más baja que la anterior.
        // «safe center»: si desborda, lo hace hacia la derecha y scrollWidth lo mide entero.
        className={cn("flex shrink-0", shrunk ? (maxHeight ? "origin-center self-center" : "origin-top self-start") : "w-full")}
        style={{ justifyContent: "safe center", width: shrunk ? fit.width : undefined, minWidth: layoutWidth || undefined, transform: shrunk ? `scale(${fit.scale})` : undefined }}
      >
        <FitContext.Provider value>{children}</FitContext.Provider>
      </div>
    </div>
  );
}

/**
 * La pieza a su tamaño; se encoge solo si se sale de su marco. Es la caja de la anatomía y de «En acción»,
 * donde la pieza ya está pensada para ese sitio: las miniaturas de dentro siguen encogiéndose ellas.
 */
export function FitOverflow({ children }: { children: React.ReactNode }) {
  return (
    <FitToBox widen={false}>
      <FitContext.Provider value={false}>{children}</FitContext.Provider>
    </FitToBox>
  );
}
