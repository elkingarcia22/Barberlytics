import { nice, ticks } from "d3-array";

import { waffleCells } from "@/components/charts/chartMath";

import { APP_LOCALE, FORMAT_LOCALE } from "~/l10n/locale";

/** Las cuentas del dibujo, sin React: así se prueban con números y no mirando la pantalla. */

export interface ValueScale {
  min: number;
  max: number;
  ticks: readonly number[];
}

const TICK_COUNT = 3;

/** La escala de los valores, en cifras redondas. Con `zero`, empieza en cero: una barra recortada miente. */
export function valueScale(values: readonly (number | null)[], zero: boolean): ValueScale {
  const known = values.filter((value): value is number => value !== null);
  const low = Math.min(...known, zero ? 0 : Infinity);
  const high = Math.max(...known, zero ? 0 : -Infinity);
  if (!Number.isFinite(low) || !Number.isFinite(high)) return { min: 0, max: 1, ticks: [0, 1] };
  // Todos iguales: se abre la escala para que la línea quede en medio y no pegada a un borde.
  const [from, to] = low === high ? [low === 0 ? 0 : low - Math.abs(low) * 0.5, high === 0 ? 1 : high + Math.abs(high) * 0.5] : [low, high];
  const [min, max] = nice(from, to, TICK_COUNT);
  return { min, max, ticks: ticks(min, max, TICK_COUNT) };
}

export const yOf = (value: number, scale: ValueScale, height: number): number => height - ((value - scale.min) / (scale.max - scale.min)) * height;

/** En qué categoría cae el dedo. Fuera del lienzo se queda en la primera o en la última. */
export function indexAt(x: number, width: number, count: number): number {
  "worklet";
  if (count <= 0 || width <= 0) return -1;
  return Math.max(0, Math.min(count - 1, Math.floor((x / width) * count)));
}

/** En qué tramo de una barra partida cae el dedo, según lo que mide cada uno. */
export function shareAt(x: number, width: number, values: readonly number[]): number {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (width <= 0 || total <= 0) return -1;
  const target = (Math.max(0, Math.min(width, x)) / width) * total;
  let reached = 0;
  for (const [index, value] of values.entries()) {
    reached += value;
    if (target <= reached) return index;
  }
  return values.length - 1;
}

/** Los rótulos que se escriben: todos si caben; si no, unos pocos a la misma distancia. */
export function visibleLabels(count: number, max: number): number[] {
  if (count <= max) return Array.from({ length: count }, (_, index) => index);
  const step = Math.ceil(count / max);
  return Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);
}

/** El centro de cada categoría. */
export const bandCenter = (index: number, width: number, count: number): number => ((index + 0.5) * width) / count;

/** Una barra con las esquinas redondas solo en la punta: la base va recta sobre la línea del cero. */
export function barPath(x: number, base: number, tip: number, width: number, radius: number): string {
  const r = Math.min(radius, width / 2, Math.abs(base - tip));
  const s = tip <= base ? 1 : -1;
  return `M${x},${base}V${tip + s * r}Q${x},${tip} ${x + r},${tip}H${x + width - r}Q${x + width},${tip} ${x + width},${tip + s * r}V${base}Z`;
}

export interface RingSegment {
  id: string;
  value: number;
  color: string;
}

export interface RingArc extends RingSegment {
  /** Lo que mide y dónde empieza, en puntos de arco. */
  dash: number;
  offset: number;
}

/** Aire entre porciones y cuánto crece la destacada, en puntos. */
export const RING_GAP = 3;
export const RING_GROW = 4;

export const ringRadius = (size: number, thickness: number): number => (size - thickness - RING_GROW) / 2;

/** Las porciones del anillo. Las que están en cero no se pintan. */
export function ringArcs(segments: readonly RingSegment[], sweep: number): RingArc[] {
  const visible = segments.filter((segment) => segment.value > 0);
  const total = visible.reduce((sum, segment) => sum + segment.value, 0);
  const gap = visible.length > 1 ? RING_GAP : 0;
  const lengths = visible.map((segment) => (segment.value / total) * sweep);
  return visible.map((segment, index) => ({
    ...segment,
    dash: Math.max(0, lengths[index] - gap),
    offset: lengths.slice(0, index).reduce((sum, length) => sum + length, 0),
  }));
}

/** La porción que hay bajo el dedo, o `null` en el centro y fuera del anillo. */
export function segmentAt(x: number, y: number, segments: readonly RingSegment[], size: number, thickness: number, half: boolean): string | null {
  const center = size / 2;
  const [dx, dy] = [x - center, y - center];
  const distance = Math.hypot(dx, dy);
  const radius = ringRadius(size, thickness);
  // Hacia dentro se perdona medio grosor de más: el dedo es más ancho que el anillo.
  if (distance > size / 2 + RING_GROW || distance < radius - thickness) return null;
  // Desde arriba (o desde la izquierda en el medio anillo), en el sentido del reloj.
  const start = half ? Math.PI : -Math.PI / 2;
  const turn = 2 * Math.PI;
  const angle = (((Math.atan2(dy, dx) - start) % turn) + turn) % turn;
  const sweep = half ? Math.PI : turn;
  if (angle > sweep) return null;
  const visible = segments.filter((segment) => segment.value > 0);
  const total = visible.reduce((sum, segment) => sum + segment.value, 0);
  let reached = 0;
  for (const segment of visible) {
    reached += (segment.value / total) * sweep;
    if (angle <= reached) return segment.id;
  }
  return visible.at(-1)?.id ?? null;
}

/** De qué parte es cada celda del waffle, por orden. */
export function waffleOwners(segments: readonly RingSegment[], side: number): RingSegment[] {
  const counts = waffleCells(segments.map((segment) => segment.value), side * side);
  return segments.flatMap((segment, index) => Array.from({ length: counts[index] }, () => segment));
}

const COMPACT_LIMITS = [
  { from: 1_000_000, unit: APP_LOCALE === "en" ? "M" : " M" },
  { from: 1_000, unit: APP_LOCALE === "en" ? "K" : " mil" },
] as const;

const numberFormat = new Intl.NumberFormat(FORMAT_LOCALE, { maximumFractionDigits: 1 });

/** Con punto de miles y coma decimal, también en cifras de cuatro dígitos («1.240»). */
export const formatNumber = (value: number): string => numberFormat.format(value);

/** Corta, para el eje: «840 mil», «1,2 M»; en inglés, «840K», «1.2M». */
export function compactNumber(value: number): string {
  const limit = COMPACT_LIMITS.find(({ from }) => Math.abs(value) >= from);
  return limit ? `${formatNumber(value / limit.from)}${limit.unit}` : formatNumber(value);
}

/** La variación con su signo: «+3,2», «-1,4», «0». A mano: no todos los motores del teléfono traen `signDisplay`. */
export const signedNumber = (value: number): string => (value > 0 ? `+${formatNumber(value)}` : formatNumber(value));

export const shareText = (value: number, total: number): string => `${total > 0 ? Math.round((value / total) * 100) : 0} %`;
