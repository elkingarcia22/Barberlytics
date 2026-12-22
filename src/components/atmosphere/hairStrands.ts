/** El pelo que cae, sin canvas: colores y trazos. Lo usan `HairBurst` en la web y en la app. */

/** Puntos con que se traza cada pelo; con más, la curva sale lisa. */
const STRAND_POINTS = 12;

/*
 * Colores de pelo de verdad (negro, castaños, alguna cana), no los del tema: es material, como
 * una foto. Sobre fondo oscuro van algo más claros, como el pelo bajo la luz del local, para que
 * se vean. El último de cada lista sale poco: son las canas.
 */
export const HAIR_ON_LIGHT = ["#16110e", "#231a15", "#33261e", "#4a382b", "#6b6460"] as const;
export const HAIR_ON_DARK = ["#5b4a3e", "#6e5848", "#816a58", "#9a8370", "#b9b2ab"] as const;
const GREY_SHARE = 0.08;

export type StrandPoints = ReadonlyArray<readonly [number, number]>;

export function pickHairColor(palette: readonly string[]): string {
  if (Math.random() < GREY_SHARE) return palette[palette.length - 1];
  return palette[Math.floor(Math.random() * (palette.length - 1))];
}

/** Recentra el trazo en su punto medio, para que gire sobre sí mismo. */
function centered(points: Array<[number, number]>): Array<[number, number]> {
  const [cx, cy] = points[Math.floor(points.length / 2)];
  return points.map(([x, y]) => [x - cx, y - cy]);
}

/** Un pelo fino y largo, muestreado en `STRAND_POINTS` puntos: casi siempre una C suave, a veces una S. */
export function strandPoints(): StrandPoints {
  const steps = Array.from({ length: STRAND_POINTS }, (_, i) => i / (STRAND_POINTS - 1));
  const isWave = Math.random() < 0.35;
  const length = 16 + Math.random() * 20;
  const amplitude = isWave ? 1.5 + Math.random() * 2 : (Math.random() - 0.5) * 6;
  const wavelength = isWave ? 2 : 1;
  return centered(steps.map((t) => [t * length, Math.sin(Math.PI * wavelength * t) * amplitude]));
}

/** Desde qué parte del largo el pelo empieza a afinarse hacia la punta. */
const TAPER_FROM = 0.55;

/** Qué parte de su grosor le queda al pelo en `t` (0 el corte, 1 la punta). */
export function taperAt(t: number): number {
  return t < TAPER_FROM ? 1 : 1 - 0.85 * ((t - TAPER_FROM) / (1 - TAPER_FROM));
}
