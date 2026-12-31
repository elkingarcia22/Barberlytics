import { BACKDROP_FRAGMENTS } from "./backdrops";

/**
 * Los shaders de `Vapor`. Todos reciben lo mismo (ver `Vapor`):
 * el gradiente de marca (`colorA` → `colorC` → `colorB`), el fondo (`colorBase`), el texto
 * (`colorInk`), si es oscuro, el tiempo y el cursor en coordenadas centradas con aspecto.
 * Cada uno termina con `finish()`, que añade un grano de un bit para que los degradados
 * largos no se partan en escalones (las «líneas» que se veían abajo).
 */
export const SHADER_PRELUDE = `
precision highp float;
varying vec2 uv;
/** El sitio real en el lienzo (0–1). uv es el de la forma, que con los bordes deshechos va encogida. */
varying vec2 frame;
uniform vec2 canvasSize;
uniform float time;
uniform vec2 pointer;
/** 1 con el cursor dentro, 0 fuera (se desvanece): sin él, el cursor «descansa» en el centro. */
uniform float pointerActive;
uniform vec3 colorA;
uniform vec3 colorB;
uniform vec3 colorC;
uniform vec3 colorBase;
uniform vec3 colorInk;
uniform float dark;
/** 1 si el humo se dispersa antes de llegar al borde del contenedor. */
uniform float dissolve;

vec2 centered() {
  vec2 p = uv - 0.5;
  p.x *= canvasSize.x / canvasSize.y;
  return p;
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 hash2(vec2 p) {
  return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amp * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    amp *= 0.5;
  }
  return value;
}

/** El gradiente de marca de punta a punta, con el tono medio en el centro. */
vec3 brand(float t) {
  t = clamp(t, 0.0, 1.0);
  return t < 0.5 ? mix(colorA, colorC, t * 2.0) : mix(colorC, colorB, t * 2.0 - 1.0);
}

/**
 * Cuánto queda del humo según lo cerca que está el borde. El ruido muerde la orilla para que se
 * deshilache en jirones: una máscara lisa se leería como un marco borroso. En el borde es siempre 0.
 */
float dispersion() {
  vec2 q = abs(frame - 0.5) * 2.0;
  float r = length(q);
  vec2 p = frame - 0.5;
  p.x *= canvasSize.x / canvasSize.y;
  float ragged = fbm(p * 2.6 + vec2(time * 0.03, -time * 0.05)) - 0.5;
  float side = max(q.x, q.y);
  float wisps = (1.0 - smoothstep(0.1, 1.15, r + ragged * 1.5)) * (1.0 - smoothstep(0.45, 1.0, side + ragged * 0.7));
  return wisps * (1.0 - smoothstep(0.8, 1.0, side));
}

void finish(vec3 color) {
  float alpha = 1.0;
  if (dissolve > 0.5) {
    // Donde no hay humo no se pinta nada: ni siquiera el color del fondo, que dibujaría la caja.
    alpha = dispersion() * smoothstep(0.0, 0.03, length(color - colorBase));
  }
  color += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 128.0;
  gl_FragColor = vec4(color, alpha);
}
`;

/**
 * El vapor, como pieza: el campo de humo (`steam`), su color (`steamColor`) y el remolino del
 * cursor (`stir`). La portada y las cabeceras lo usan igual; cambia la forma que le dan.
 */
export const STEAM_CORE = `
vec2 stir(vec2 p, float strength) {
  vec2 toPointer = p - pointer;
  float angle = exp(-dot(toPointer, toPointer) * 5.0) * strength;
  return pointer + mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * toPointer;
}

float steam(vec2 p, float t, out vec2 r) {
  vec2 q = vec2(fbm(p * 1.6 + t), fbm(p * 1.6 - t + 5.2));
  r = vec2(fbm(p * 1.3 + q * 2.4 + vec2(1.7, 9.2) + t * 1.5), fbm(p * 1.3 + q * 2.4 + vec2(8.3, 2.8) - t));
  return fbm(p * 1.2 + r * 2.0);
}

/**
 * En claro los colores de marca son oscuros (están hechos para texto y botones) y, aguados sobre un fondo
 * casi blanco, dan un beige sucio. Se les sube la luz sin tocar el matiz ni la saturación; un gris se queda gris.
 */
vec3 luminous(vec3 color) {
  float high = max(color.r, max(color.g, color.b));
  float low = min(color.r, min(color.g, color.b));
  float saturation = (high - low) / max(high, 0.001);
  return color * mix(high, 1.0, 0.8 * smoothstep(0.1, 0.5, saturation)) / max(high, 0.001);
}

vec3 steamColor(float f, vec2 r) {
  vec3 color = brand(f * 1.6 - 0.25 + r.x * 0.3);
  // Sobre blanco no se ve un brillo blanco: en claro el volumen lo dan los pliegues, que cargan el color.
  if (dark < 0.5) return luminous(color) * (1.0 - 0.14 * smoothstep(0.4, 0.75, r.y));
  return color + pow(max(r.y - 0.45, 0.0) * 2.0, 3.0) * mix(vec3(1.0), colorC, 0.5) * 0.5;
}
`;

/**
 * La entrada de la portada: «Vapor». La toalla caliente: humo de colores de marca que se
 * arremolina sin prisa, como una malla de gradiente viva. El cursor remueve el vapor.
 */
export const STEAM = `${STEAM_CORE}
void main() {
  vec2 r;
  float f = steam(stir(centered(), 1.4), time * 0.12, r);
  // En claro el humo deja huecos de luz entre los jirones: lleno de lado a lado se lee como una mancha.
  float body = dark > 0.5 ? smoothstep(0.15, 0.75, f + 0.3 * r.y) : smoothstep(0.36, 0.86, f + 0.3 * r.y);
  finish(mix(colorBase, steamColor(f, r), body));
}`;

/**
 * La familia «Vapor» para las páginas internas. Es el mismo humo de la portada, pero aquí se
 * queda en un borde o sube en un hilo para que el título mande. Todas parten de la «Bruma
 * lateral», la que el usuario eligió: humo a media fuerza, la zona del texto limpia.
 */
const MIST = `${STEAM_CORE}
float mist(vec2 p, float t, out float f, out vec2 r) {
  f = steam(p, t, r);
  return smoothstep(0.18, 0.75, f + 0.3 * r.y);
}

float aspect() {
  return canvasSize.x / canvasSize.y;
}

/** Humo suelto sobre la página: la fuerza es la transparencia, sin color de fondo. En el borde es 0. */
void drift(vec3 color, float strength) {
  vec2 toEdge = min(frame, 1.0 - frame);
  float guard = smoothstep(0.0, 0.14, toEdge.y) * smoothstep(0.0, 0.07, toEdge.x);
  color += (hash(gl_FragCoord.xy + fract(time)) - 0.5) / 128.0;
  gl_FragColor = vec4(color, clamp(strength * guard, 0.0, 1.0));
}
`;

/* ── Cabeceras ──────────────────────────────────────────────────────────────────────────── */

/** Bruma lateral. El vapor sube por la derecha, detrás de la muestra; la izquierda queda limpia. */
export const VAPOR_SIDE = `${MIST}
/**
 * El humo de la portada con el claro corrido: rodea el titulo, que va a la izquierda a media altura,
 * y se carga hacia la derecha. El unico hueco es el del titulo.
 */
void besideTitle() {
  vec2 p = centered();
  float n = fbm(p * 2.2 + vec2(time * 0.04, -time * 0.03)) - 0.5;
  float weight = mix(0.5, 1.0, smoothstep(0.1, 0.65, frame.x + n * 0.3));
  float clear = smoothstep(0.55, 1.75, length((frame - vec2(0.2, 0.5)) / vec2(0.23, 0.2)) + n * 0.5);
  float f; vec2 r;
  float body = mist(stir(p, 1.2) + vec2(time * 0.03, -time * 0.015), time * 0.09, f, r);
  float reach = smoothstep(0.0, 0.95, dispersion());
  drift(steamColor(f, r), reach * weight * clear * (0.1 + 0.9 * body * body) * 0.6);
}

void main() {
  if (dissolve > 0.5) {
    besideTitle();
    return;
  }
  vec2 p = centered();
  p.y -= time * 0.03;
  float f; vec2 r;
  float body = mist(stir(p * 1.15, 1.2), time * 0.1, f, r);
  body *= smoothstep(0.28, 0.95, uv.x) * (0.55 + 0.45 * smoothstep(0.0, 0.8, uv.y));
  finish(mix(colorBase, steamColor(f, r), body));
}`;

/**
 * Columna. Un hilo de vapor que sale de detrás de la muestra, abajo a la derecha, y sube
 * meciéndose: estrecho al nacer, ancho y deshecho arriba. El cursor lo empuja de lado.
 */
export const VAPOR_COLUMN = `${MIST}
void main() {
  vec2 p = centered();
  float h = uv.y;
  float source = 0.36 * aspect();
  float sway = (fbm(vec2(h * 1.8 - time * 0.22, 3.0)) - 0.5) * (0.2 + h * 1.1);
  float near = exp(-dot(p - pointer, p - pointer) * 1.5);
  float dx = p.x - source - sway - (pointer.x - source) * 0.25 * h * near;
  float width = 0.16 + h * 0.75;
  float shape = exp(-dx * dx / (width * width)) * (1.0 - smoothstep(0.55, 1.05, h));

  float f; vec2 r;
  float body = mist(vec2(p.x * 1.1, p.y * 0.55 - time * 0.1) * 1.4, time * 0.08, f, r);
  finish(mix(colorBase, steamColor(f, r), body * shape));
}`;

/** Bruma baja. El vapor se queda pegado al suelo de la cabecera, como el que sale de una toalla caliente sobre el mueble. */
export const VAPOR_FLOOR = `${MIST}
/** Un banco de vapor: tendido abajo, mas alto en el centro, con lenguas que suben y se deshacen. */
void tongues() {
  vec2 p = centered();
  float n = fbm(p * 1.9 + vec2(time * 0.03, -time * 0.07)) - 0.5;
  float across = (frame.x - 0.5) * 2.0 + n * 0.35;
  float bank = max(1.0 - across * across, 0.0);
  float reach = 0.24 + bank * (0.12 + 0.75 * fbm(vec2(p.x * 1.3 + n * 0.6, time * 0.05)));
  float h = frame.y - 0.08 * (1.0 - bank) + n * 0.32;
  float rise = smoothstep(0.08, 0.42, h) * (1.0 - smoothstep(0.22, max(reach, 0.3), h));
  float f; vec2 r;
  float body = mist(stir(p, 1.0) * vec2(1.0, 1.25) + vec2(time * 0.015, -time * 0.05), time * 0.07, f, r);
  drift(steamColor(f, r), rise * smoothstep(0.0, 0.6, bank) * (0.12 + 0.88 * body * body) * smoothstep(0.0, 0.28, frame.y) * 0.8);
}

void main() {
  if (dissolve > 0.5) {
    tongues();
    return;
  }
  vec2 p = centered();
  p.x -= time * 0.02;
  float f; vec2 r;
  float body = mist(stir(p * vec2(0.8, 1.6), 1.0), time * 0.09, f, r);
  body *= (1.0 - smoothstep(0.05, 0.6, uv.y)) * (0.35 + 0.65 * smoothstep(0.1, 0.9, uv.x));
  finish(mix(colorBase, steamColor(f, r), body));
}`;

/** Esquina. Un halo de vapor que se asoma por la esquina de arriba a la derecha y se abre hacia el centro. */
export const VAPOR_CORNER = `${MIST}
void main() {
  vec2 p = centered();
  float f; vec2 r;
  float body = mist(stir(p * 1.2 + vec2(0.0, time * 0.02), 1.2), time * 0.1, f, r);
  vec2 corner = (uv - vec2(1.0, 1.0)) * vec2(aspect() * 0.45, 1.0);
  body *= 1.0 - smoothstep(0.15, 1.05, length(corner));
  finish(mix(colorBase, steamColor(f, r), body));
}`;

/** Velo. El vapor ocupa toda la cabecera pero a un cuarto de fuerza: textura, no protagonista. */
export const VAPOR_VEIL = `${MIST}
void main() {
  float f; vec2 r;
  float body = mist(stir(centered() * 0.9, 1.4), time * 0.08, f, r);
  float strength = 0.22 + 0.2 * smoothstep(0.3, 1.0, uv.x);
  finish(mix(colorBase, steamColor(f, r), body * strength));
}`;

/* ── Fondos de página ───────────────────────────────────────────────────────────────────── */

/**
 * Niebla. Una nube de vapor arriba a la derecha que vaga despacio por su rincón y se inclina
 * hacia el cursor sin seguirlo del todo. El resto de la página queda limpio.
 */
export const PAGE_FOG = `${MIST}
void main() {
  vec2 p = centered();
  float f; vec2 r;
  float body = mist(stir(p * 0.9, 1.0), time * 0.06, f, r);
  vec2 rest = vec2(0.3 * aspect(), 0.3) + vec2(sin(time * 0.13), cos(time * 0.11)) * vec2(0.08 * aspect(), 0.06);
  vec2 focus = mix(rest, pointer, 0.35 * smoothstep(0.0, 0.05, length(pointer)));
  vec2 d = (p - focus) * vec2(0.55, 0.9);
  float cloud = exp(-dot(d, d) * 2.4);
  finish(mix(colorBase, steamColor(f, r), body * cloud * 0.55));
}`;

/** Techo. El vapor se acumula arriba y se disuelve antes de la mitad: la cabecera respira, el contenido no. */
export const PAGE_CEILING = `${MIST}
void main() {
  vec2 p = centered();
  float f; vec2 r;
  float body = mist(stir(p * vec2(0.6, 1.0) + vec2(time * 0.015, 0.0), 1.0), time * 0.07, f, r);
  body *= smoothstep(0.65, 1.0, uv.y) * 0.105;
  finish(mix(colorBase, steamColor(f, r), body));
}`;

/** Margen. Un hilo de vapor sube despacio por el borde derecho, fuera de donde se lee. */
export const PAGE_MARGIN = `${MIST}
void main() {
  vec2 p = centered();
  float f; vec2 r;
  float body = mist(vec2(p.x * 1.4, p.y * 0.6 - time * 0.06) * 1.3, time * 0.07, f, r);
  float edge = smoothstep(0.72, 1.0, uv.x + (fbm(vec2(uv.y * 2.0, time * 0.05)) - 0.5) * 0.12);
  finish(mix(colorBase, steamColor(f, r), body * edge * 0.6));
}`;

/** Halo. El vapor solo aparece alrededor del cursor, como el aliento sobre un espejo; quieto, descansa arriba a la derecha. */
export const PAGE_HALO = `${MIST}
void main() {
  vec2 p = centered();
  float f; vec2 r;
  float body = mist(stir(p * 1.1, 1.0), time * 0.08, f, r);
  vec2 rest = vec2(0.32 * aspect(), 0.32);
  vec2 focus = mix(rest, pointer, smoothstep(0.0, 0.05, length(pointer)));
  float halo = exp(-dot(p - focus, p - focus) * 4.0);
  finish(mix(colorBase, steamColor(f, r), body * halo * 0.12));
}`;

/** Las formas de `Vapor`: dónde vive el humo dentro de su contenedor, y los fondos de módulo (`backdrops.ts`). */
export const VAPOR_FRAGMENTS = {
  full: STEAM,
  side: VAPOR_SIDE,
  column: VAPOR_COLUMN,
  floor: VAPOR_FLOOR,
  corner: VAPOR_CORNER,
  veil: VAPOR_VEIL,
  fog: PAGE_FOG,
  ceiling: PAGE_CEILING,
  margin: PAGE_MARGIN,
  halo: PAGE_HALO,
  ...BACKDROP_FRAGMENTS,
} as const;

export type VaporShape = keyof typeof VAPOR_FRAGMENTS;
