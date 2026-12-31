/** Encuadra una pieza dibujada en perspectiva: calcula cuánto ocupa ya girada y la escala y el sitio para que quepa entera. */

export interface Size {
  w: number;
  h: number;
}

export interface SceneTilt {
  /** Grados que se tumba hacia atrás. */
  x: number;
  /** Grados que gira sobre el suelo. */
  z: number;
  /** Lo que sube la capa de arriba, en px. */
  lift: number;
  perspective: number;
}

export interface SceneFit {
  scale: number;
  /** Lo que hay que correrla, ya escalada, para que quede en el centro. */
  x: number;
  y: number;
}

const FLAT: SceneTilt = { x: 0, z: 0, lift: 0, perspective: 1 };
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** Una esquina de la pieza (desde su centro), girada y proyectada como lo hace el navegador. */
function project(x: number, y: number, z: number, tilt: SceneTilt): [number, number] {
  const spunX = x * Math.cos(rad(tilt.z)) - y * Math.sin(rad(tilt.z));
  const spunY = x * Math.sin(rad(tilt.z)) + y * Math.cos(rad(tilt.z));
  const depth = spunY * Math.sin(rad(tilt.x)) + z * Math.cos(rad(tilt.x));
  const near = tilt.x === 0 ? 1 : 1 / (1 - depth / tilt.perspective);
  return [spunX * near, (spunY * Math.cos(rad(tilt.x)) - z * Math.sin(rad(tilt.x))) * near];
}

export function fitScene(piece: Size, stage: Size, tilt: SceneTilt = FLAT, { pad = 0, max = 1 }: { pad?: number; max?: number } = {}): SceneFit {
  if (!piece.w || !piece.h || !stage.w || !stage.h) return { scale: 1, x: 0, y: 0 };
  const corners = [0, tilt.lift].flatMap((z) => [-1, 1].flatMap((sx) => [-1, 1].map((sy) => project((sx * piece.w) / 2, (sy * piece.h) / 2, z, tilt))));
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(max, (stage.w - pad * 2) / (right - left), (stage.h - pad * 2) / (bottom - top));
  return { scale, x: (-(left + right) / 2) * scale, y: (-(top + bottom) / 2) * scale };
}
