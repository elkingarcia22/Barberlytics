import * as React from "react";
import { useTheme } from "@/themes";

/** Medir el contraste en vivo sobre el elemento de verdad: lo usan las fichas «dos» (Botón, Color). */

/* ── Medir ─────────────────────────────────────────────────────────────────────────────── */

type Rgba = [number, number, number, number];

let scratchCtx: CanvasRenderingContext2D | null = null;

/** Cualquier color CSS a [r, g, b, a] de 0 a 1, normalizado por el lienzo. */
export function rgbaOf(color: string): Rgba {
  if (!scratchCtx) {
    const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
    scratchCtx = canvas.getContext("2d", { willReadFrequently: true });
  }
  if (!scratchCtx) return [0, 0, 0, 0];
  scratchCtx.fillStyle = "rgba(0, 0, 0, 0)";
  scratchCtx.fillStyle = color;
  const value = String(scratchCtx.fillStyle);
  if (value.startsWith("#")) {
    const n = parseInt(value.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
  }
  const srgb = value.match(/^color\(srgb ([^)]+)\)/);
  if (srgb) {
    const [rgb, alpha] = srgb[1].split("/");
    const [r, g, b] = rgb.trim().split(/\s+/).map(Number);
    return [r, g, b, alpha ? Number(alpha) : 1];
  }
  if (value.startsWith("rgb")) {
    const parts = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
    return [parts[0] / 255, parts[1] / 255, parts[2] / 255, parts[3] ?? 1];
  }
  // oklab(), oklch(), color-mix()…: el lienzo no los pasa a rgb en texto, así que se pinta un píxel y se lee.
  scratchCtx.clearRect(0, 0, 1, 1);
  scratchCtx.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = scratchCtx.getImageData(0, 0, 1, 1).data;
  return a ? [r / 255, g / 255, b / 255, a / 255] : [0, 0, 0, 0];
}

const over = (top: Rgba, bottom: [number, number, number]): [number, number, number] => [
  top[0] * top[3] + bottom[0] * (1 - top[3]),
  top[1] * top[3] + bottom[1] * (1 - top[3]),
  top[2] * top[3] + bottom[2] * (1 - top[3]),
];

/** El fondo que de verdad queda detrás del texto: el del botón sumado al de lo que lo contiene, capa a capa. */
export function backgroundBehind(node: Element): [number, number, number] {
  const layers: Rgba[] = [];
  let current: Element | null = node;
  while (current) {
    const layer = rgbaOf(getComputedStyle(current).backgroundColor);
    if (layer[3] > 0) layers.push(layer);
    if (layer[3] >= 0.999) break;
    current = current.parentElement;
  }
  const base = layers.at(-1)?.[3] === 1 ? layers.pop()! : rgbaOf(getComputedStyle(document.body).backgroundColor);
  let color: [number, number, number] = [base[0], base[1], base[2]];
  for (const layer of layers.reverse()) color = over(layer, color);
  return color;
}

function luminance([r, g, b]: [number, number, number]): number {
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export interface Measure {
  ratio: number;
  text: string;
  bg: string;
}

const hex = ([r, g, b]: [number, number, number]) => `#${[r, g, b].map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`;

export function measure(node: HTMLElement): Measure {
  const bg = backgroundBehind(node);
  const text = over(rgbaOf(getComputedStyle(node).color), bg);
  const [light, dark] = [luminance(text), luminance(bg)].sort((a, b) => b - a);
  return { ratio: (light + 0.05) / (dark + 0.05), text: hex(text), bg: hex(bg) };
}

const fromHex = (value: string): [number, number, number] => {
  const n = parseInt(value.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** El contraste de esa misma tinta si se pintara con otra opacidad sobre su fondo (0–1). */
export function ratioAtAlpha(sample: Measure, alpha: number): number {
  const bg = fromHex(sample.bg);
  const text = over([...fromHex(sample.text), alpha], bg);
  const [light, dark] = [luminance(text), luminance(bg)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** Los niveles de WCAG para texto normal (el de un botón), y el de texto grande como aviso. */
export function levelOf(ratio: number): { label: string; tone: "success" | "warning" | "destructive" } {
  if (ratio >= 7) return { label: "AAA", tone: "success" };
  if (ratio >= 4.5) return { label: "AA", tone: "success" };
  if (ratio >= 3) return { label: "Solo grande", tone: "warning" };
  return { label: "No pasa", tone: "destructive" };
}

export const TONE_CLASSES = {
  success: { chip: "bg-success/15 text-success", bar: "bg-success" },
  warning: { chip: "bg-warning/15 text-warning", bar: "bg-warning" },
  destructive: { chip: "bg-destructive/15 text-destructive", bar: "bg-destructive" },
} as const;

/** El tope de la escala de la barra: más allá de 12:1 todo se lee igual de bien. */
export const SCALE_MAX = 12;
const COUNT_MS = 600;

/** El número sube hasta su valor al cambiar de variante: se nota que es una medida, no un texto. */
export function useCountUp(target: number): number {
  const [value, setValue] = React.useState(target);
  const from = React.useRef(target);
  React.useEffect(() => {
    // Con «reducir movimiento» llega de una vez, en el primer fotograma.
    const duration = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : COUNT_MS;
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const t = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(origin + (target - origin) * eased);
      if (t < 1) frame = requestAnimationFrame(tick);
      else from.current = target;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

/**
 * Vuelve a medir un fotograma después de cada cambio de tema o de modo (o de `key`), cuando los
 * colores nuevos ya están pintados.
 */
export function useRemeasure(run: () => void, key = ""): void {
  const { tokens, resolvedMode } = useTheme();
  const runRef = React.useRef(run);
  React.useLayoutEffect(() => {
    runRef.current = run;
  });
  React.useEffect(() => {
    const id = requestAnimationFrame(() => runRef.current());
    return () => cancelAnimationFrame(id);
  }, [tokens, resolvedMode, key]);
}


/* ── La tinta que respira ──────────────────────────────────────────────────────────────── */

const BREATH_MS = 7000;
/** Lo más bajo que llega la tinta al respirar. */
export const MIN_ALPHA = 0.25;

/** La tinta que respira sola: baja hasta `floor` y vuelve, hasta que alguien toca el deslizador. */
export function useBreath(held: boolean, floor = MIN_ALPHA): [number, (value: number) => void] {
  const [alpha, setAlpha] = React.useState(1);
  React.useEffect(() => {
    if (held || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const phase = ((now - start) % BREATH_MS) / BREATH_MS;
      const wave = (1 - Math.cos(phase * Math.PI * 2)) / 2;
      setAlpha(1 - wave * (1 - floor));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [held, floor]);
  return [alpha, setAlpha];
}

/** El contraste con un velo blanco encima de todo, como el reflejo del sol en una pantalla (0–1). */
export function ratioUnderVeil(sample: Measure, veil: number): number {
  const white: Rgba = [1, 1, 1, veil];
  const [light, dark] = [luminance(over(white, fromHex(sample.text))), luminance(over(white, fromHex(sample.bg)))].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}
