import { HAIR_ON_DARK, HAIR_ON_LIGHT, pickHairColor, strandPoints, taperAt, type StrandPoints } from "@/components/atmosphere/hairStrands";

/** Cuánto dura la caída; desde `FADE_START_MS` el pelo se apaga. */
export const FALL_MS = 4600;
const FADE_START_MS = 3300;
/** No caen todos a la vez: se van soltando, más al principio. */
const RELEASE_MS = 1400;
/** Lo que tarda un pelo en coger su velocidad: el aire lo frena. */
const SETTLE_S = 0.45;
/** Lado de la caja de un pelo: el más largo mide 36 pt y gira dentro. */
export const STRAND_BOX = 40;

export interface Strand {
  d: string;
  color: string;
  alpha: number;
  delay: number;
  x: number;
  y: number;
  /** Puntos por segundo, hacia abajo y de lado. */
  speed: number;
  drift: number;
  angle: number;
  spin: number;
  sway: number;
  swaySpeed: number;
  phase: number;
}

/** El pelo como una forma cerrada: del grosor del corte a una punta casi invisible. */
export function strandShape(points: StrandPoints, width: number): string {
  const last = points.length - 1;
  const half = STRAND_BOX / 2;
  const side = (sign: 1 | -1) =>
    points.map(([x, y], index) => `${(x + half).toFixed(1)} ${(y + half + (sign * width * taperAt(index / last)) / 2).toFixed(2)}`);
  return `M${[...side(1), ...side(-1).reverse()].join("L")}Z`;
}

export function createStrands(count: number, size: { width: number; height: number }, mode: "light" | "dark"): readonly Strand[] {
  const palette = mode === "dark" ? HAIR_ON_DARK : HAIR_ON_LIGHT;
  return Array.from({ length: count }, () => ({
    d: strandShape(strandPoints(), 1 + Math.random() * 0.8),
    color: pickHairColor(palette),
    alpha: 0.8 + Math.random() * 0.2,
    delay: Math.random() ** 1.6 * RELEASE_MS,
    x: Math.random() * size.width,
    y: -STRAND_BOX - Math.random() * 40,
    // Cruza la pantalla en 2,4–4,4 s, sea alta o baja.
    speed: size.height / (2.4 + Math.random() * 2),
    drift: (Math.random() - 0.5) * 36,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 5,
    sway: 6 + Math.random() * 14,
    swaySpeed: 1.6 + Math.random() * 2.4,
    phase: Math.random() * Math.PI * 2,
  }));
}

/** Dónde está un pelo a los `clock` ms. Una cuenta directa, sin pasos: corre en el hilo de la interfaz. */
export function strandAt(strand: Strand, clock: number): { x: number; y: number; angle: number; opacity: number } {
  "worklet";
  const t = Math.max(0, clock - strand.delay) / 1000;
  const fade = clock < FADE_START_MS ? 1 : Math.max(0, 1 - (clock - FADE_START_MS) / (FALL_MS - FADE_START_MS));
  return {
    x: strand.x + strand.drift * t + Math.sin(strand.phase + t * strand.swaySpeed) * strand.sway,
    y: strand.y + strand.speed * (t - SETTLE_S * (1 - Math.exp(-t / SETTLE_S))),
    angle: strand.angle + strand.spin * t,
    opacity: t > 0 ? strand.alpha * fade : 0,
  };
}
