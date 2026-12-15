import * as React from "react";
import { useTheme } from "@/themes";

/**
 * Los colores del tema ya resueltos, para lo que se pinta fuera del CSS (canvas y WebGL).
 * Se vuelve a leer cada vez que cambian los tokens o el modo: cambia el tema y la animación
 * se repinta con él, igual que el resto de la doc.
 */
export interface ThemePalette {
  brandFrom: string;
  brandVia: string;
  brandTo: string;
  brand: string;
  aiStart: string;
  aiEnd: string;
  surface: string;
  app: string;
  text: string;
  muted: string;
  border: string;
  isDark: boolean;
}

const VARS = {
  brandFrom: "--color-brand-gradient-from",
  brandVia: "--color-brand-gradient-via",
  brandTo: "--color-brand-gradient-to",
  brand: "--color-brand",
  aiStart: "--color-ai-gradient-start",
  aiEnd: "--color-ai-gradient-end",
  surface: "--color-surface",
  app: "--color-bg-app",
  text: "--color-text-primary",
  muted: "--color-text-muted",
  border: "--color-border",
} as const;

export function useThemePalette(): ThemePalette {
  const { tokens, resolvedMode } = useTheme();
  const [palette, setPalette] = React.useState<ThemePalette>(() => read(resolvedMode === "dark"));
  React.useEffect(() => {
    // Un cuadro de espera: el ThemeProvider escribe las variables en un efecto propio.
    const id = requestAnimationFrame(() => setPalette(read(resolvedMode === "dark")));
    return () => cancelAnimationFrame(id);
  }, [tokens, resolvedMode]);
  return palette;
}

function read(isDark: boolean): ThemePalette {
  const css = typeof window === "undefined" ? null : getComputedStyle(document.documentElement);
  const get = (name: string, fallback: string) => css?.getPropertyValue(name).trim() || fallback;
  return {
    brandFrom: get(VARS.brandFrom, "#0c5bef"),
    brandVia: get(VARS.brandVia, "#3d7bff"),
    brandTo: get(VARS.brandTo, "#7a5cff"),
    brand: get(VARS.brand, "#0c5bef"),
    aiStart: get(VARS.aiStart, "#0c5bef"),
    aiEnd: get(VARS.aiEnd, "#b14cff"),
    surface: get(VARS.surface, isDark ? "#14161c" : "#ffffff"),
    app: get(VARS.app, isDark ? "#0c0d11" : "#f5f6f8"),
    text: get(VARS.text, isDark ? "#f5f5f5" : "#111111"),
    muted: get(VARS.muted, "#8a8f98"),
    border: get(VARS.border, "#d9dbe0"),
    isDark,
  };
}

/** Cualquier color CSS (hex, rgb, hsl) a [r, g, b] en 0–1, con el propio navegador como intérprete. */
export function toRgb(color: string): [number, number, number] {
  if (typeof document === "undefined") return [0, 0, 0];
  const ctx = scratch();
  ctx.fillStyle = "#000";
  ctx.fillStyle = color;
  const value = String(ctx.fillStyle);
  if (value.startsWith("#")) {
    const n = parseInt(value.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const parts = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0];
  return [parts[0] / 255, parts[1] / 255, parts[2] / 255];
}

let scratchCtx: CanvasRenderingContext2D | null = null;
function scratch(): CanvasRenderingContext2D {
  if (!scratchCtx) scratchCtx = document.createElement("canvas").getContext("2d")!;
  return scratchCtx;
}

export function rgba(color: string, alpha: number): string {
  const [r, g, b] = toRgb(color);
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alpha})`;
}

/** El tamaño de un elemento, al vuelo. */
export function useElementSize<T extends HTMLElement>(): [React.RefObject<T | null>, { width: number; height: number }] {
  const ref = React.useRef<T | null>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

/** `false` mientras el elemento no se ve: las animaciones se paran fuera de pantalla. */
export function useInView<T extends HTMLElement>(ref: React.RefObject<T | null>): boolean {
  const [inView, setInView] = React.useState(true);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}
