import * as React from "react";
import { VAHO_STROKE } from "../../components/vahoLogoSvg";

/** Las cuentas y los ganchos de los movimientos de la marca: tiempo, azar fijo, puntos del trazo y medidas. */

/* ── Cuentas ────────────────────────────────────────────────────────────────────────── */

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
/** Cuánto va de un tramo [from, to] de la línea de tiempo, de 0 a 1. */
export const seg = (t: number, from: number, to: number) => clamp01((t - from) / (to - from));
export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
export const easeOut = (x: number) => 1 - (1 - x) ** 3;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** Sube y baja: 0 en los extremos, 1 en el medio. */
export const bell = (x: number) => Math.sin(Math.PI * clamp01(x));
/** Un número fijo entre 0 y 1 para cada índice: el «azar» no cambia entre repeticiones. */
export const rand = (index: number, salt = 0) => {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

export interface Point {
  x: number;
  y: number;
}

const pathCache = new Map<string, SVGPathElement | null>();
function pathFor(d: string): SVGPathElement | null {
  if (pathCache.has(d)) return pathCache.get(d) ?? null;
  let node: SVGPathElement | null = null;
  if (typeof document !== "undefined") {
    const made = document.createElementNS("http://www.w3.org/2000/svg", "path");
    made.setAttribute("d", d);
    node = typeof made.getTotalLength === "function" ? made : null;
  }
  pathCache.set(d, node);
  return node;
}

/** El punto del trazo `d` a una fracción (0–1) de su largo. */
export function pointAt(d: string, fraction: number, fallback: Point = { x: 32, y: 53 }): Point {
  const node = pathFor(d);
  if (!node) return fallback;
  const point = node.getPointAtLength(node.getTotalLength() * clamp01(fraction));
  return { x: point.x, y: point.y };
}

export const useSvgId = (prefix: string) => `${prefix}${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;

export const MARK_STROKE = { fill: "none", strokeWidth: VAHO_STROKE, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/* ── Medir ──────────────────────────────────────────────────────────────────────────── */

export interface Size {
  w: number;
  h: number;
}

/** El tamaño de un elemento, al día. Devuelve la ref que hay que ponerle. */
export function useSize<T extends Element>(): [(node: T | null) => void, Size] {
  const [size, setSize] = React.useState<Size>({ w: 0, h: 0 });
  const observer = React.useRef<ResizeObserver | null>(null);
  const ref = React.useCallback((node: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!node || typeof ResizeObserver === "undefined") return;
    observer.current = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    observer.current.observe(node);
  }, []);
  return [ref, size];
}

