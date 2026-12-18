import * as React from "react";
import { cn } from "@/lib/utils";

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
}

export function FitToBox({ children, maxHeight, className, onScale }: FitToBoxProps) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const [fit, setFit] = React.useState<Fit>(FITS);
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
      const hidden = Array.from(piece.querySelectorAll<HTMLElement>("*")).reduce((most, node) => {
        if (!SCROLLS.test(getComputedStyle(node).overflowX)) return most;
        return Math.max(most, node.scrollWidth - node.clientWidth);
      }, 0);
      const height = piece.offsetHeight;
      const fitFor = (w: number) => Math.min(1, available / Math.max(w, 1), maxHeight ? maxHeight / Math.max(height, 1) : 1);
      // Si enseñarlo todo la dejaría diminuta (una tira de días, un heatmap), la pieza conserva su scroll.
      const whole = Math.max(piece.scrollWidth, piece.clientWidth + hidden);
      const width = fitFor(whole) >= MIN_WHOLE_SCALE ? whole : piece.scrollWidth;
      const scale = fitFor(width);
      const next = scale < 1 ? { scale, width, height } : FITS;
      setFit((prev) => (prev.scale === next.scale && prev.width === next.width && prev.height === next.height ? prev : next));
      onScaleRef.current?.(scale);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(piece);
    return () => observer.disconnect();
  }, [maxHeight]);

  const shrunk = fit.scale < 1;
  return (
    <div ref={outer} className={cn("flex w-full min-w-0 justify-center", className)} style={shrunk ? { height: fit.height * fit.scale } : undefined}>
      <div
        ref={inner}
        // «safe center»: si desborda, lo hace hacia la derecha y scrollWidth lo mide entero.
        className={cn("flex shrink-0", shrunk ? (maxHeight ? "origin-center self-center" : "origin-top") : "w-full")}
        style={{ justifyContent: "safe center", width: shrunk ? fit.width : undefined, transform: shrunk ? `scale(${fit.scale})` : undefined }}
      >
        {children}
      </div>
    </div>
  );
}
