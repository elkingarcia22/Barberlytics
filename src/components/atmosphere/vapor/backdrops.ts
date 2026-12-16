/**
 * Los fondos de módulo. Cada módulo de la app lleva su propia idea, distinta del vapor, pero
 * todas comparten el motor de `Vapor` (mismos colores del tema, pausa fuera de pantalla,
 * reducir movimiento) y la misma regla: son fondo, así que se quedan por debajo de ~0,2 de
 * fuerza, se apartan de donde se lee y se mueven despacio. Ninguno usa `fbm` de cinco octavas
 * por píxel varias veces: son baratos.
 *
 * Calendario (techo) y Clientes (halo) siguen con el vapor.
 */

const UTIL = `
float aspect() {
  return canvasSize.x / canvasSize.y;
}

/* Una línea fina (px píxeles) a d unidades de distancia, en alto del lienzo. */
float hairline(float d, float px) {
  return 1.0 - smoothstep(0.0, px, abs(d) * canvasSize.y);
}
`;

/** Curvas (Métricas). Curvas de nivel de un terreno que cambia despacio, como datos que se acomodan. */
export const BACKDROP_CONTOURS = `${UTIL}
void main() {
  vec2 p = centered();
  float h = fbm(p * 1.1 + vec2(time * 0.012, -time * 0.009));
  float band = fract(h * 10.0);
  float line = hairline(min(band, 1.0 - band) / 10.0 / 1.1, 1.4);
  float mask = smoothstep(0.15, 1.0, uv.x) * smoothstep(0.0, 0.6, uv.y);
  finish(mix(colorBase, brand(h * 1.4 - 0.2), line * mask * 0.2));
}`;

/** Aurora (Fidelización). Tres cintas de luz que ondean arriba, como una aurora tenue. */
export const BACKDROP_AURORA = `${UTIL}
void main() {
  vec3 glow = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float center = 0.8 + 0.05 * k + 0.05 * sin(uv.x * 2.6 + time * 0.11 + k * 2.1) + 0.03 * noise(vec2(uv.x * 3.0 + time * 0.05, k * 7.0));
    float d = (uv.y - center) / (0.045 + 0.02 * k);
    float ribbon = exp(-d * d) * (0.55 + 0.45 * sin(uv.x * 5.0 - time * 0.16 + k * 1.7));
    glow += brand(uv.x * 0.8 + k * 0.25) * ribbon;
    total += ribbon;
  }
  vec3 tone = glow / max(total, 0.001);
  finish(mix(colorBase, tone, clamp(total, 0.0, 1.0) * 0.17));
}`;

/** Malla (Servicios). Tres manchas de los colores de marca que se mezclan en su rincón como una malla de gradiente. */
export const BACKDROP_MESH = `${UTIL}
void main() {
  vec2 p = centered();
  float a = aspect();
  float t = time * 0.08;
  vec2 c1 = vec2(0.36 * a, 0.3) + vec2(sin(t), cos(t * 1.3)) * vec2(0.1 * a, 0.08);
  vec2 c2 = vec2(0.18 * a, 0.42) + vec2(cos(t * 0.9), sin(t * 1.1)) * vec2(0.12 * a, 0.06);
  vec2 c3 = vec2(0.44 * a, 0.05) + vec2(sin(t * 1.2 + 2.0), cos(t * 0.8)) * vec2(0.06 * a, 0.12);
  float w1 = exp(-dot(p - c1, p - c1) * 7.0);
  float w2 = exp(-dot(p - c2, p - c2) * 9.0);
  float w3 = exp(-dot(p - c3, p - c3) * 8.0);
  float sum = w1 + w2 + w3;
  vec3 tone = (colorA * w1 + colorC * w2 + colorB * w3) / max(sum, 0.001);
  finish(mix(colorBase, tone, clamp(sum, 0.0, 1.0) * 0.18));
}`;

/** Destellos (Productos). Brillos sueltos que se encienden y se apagan, como el brillo de una pomada. */
export const BACKDROP_GLINTS = `${UTIL}
void main() {
  vec2 p = centered();
  float cell = 0.07;
  vec2 id = floor(p / cell);
  vec2 local = fract(p / cell) - 0.5;
  float seed = hash(id);
  vec2 offset = (hash2(id + 3.1) - 0.5) * 0.6;
  float twinkle = pow(max(sin(time * 0.6 + seed * 40.0), 0.0), 5.0);
  vec2 d = (local - offset) * cell * canvasSize.y;
  float star = exp(-dot(d, d) * 0.08) + 0.5 * exp(-abs(d.x) * 0.25 - d.y * d.y * 0.5) + 0.5 * exp(-abs(d.y) * 0.25 - d.x * d.x * 0.5);
  float on = step(0.72, seed) * twinkle;
  float mask = smoothstep(0.1, 0.9, uv.x * 0.6 + uv.y * 0.6);
  finish(mix(colorBase, brand(seed), clamp(star * on, 0.0, 1.0) * mask * 0.7));
}`;

/** Ondas (Transacciones). Hilos finos que corren abajo como un flujo de dinero que entra y sale. */
export const BACKDROP_WAVES = `${UTIL}
void main() {
  float line = 0.0;
  vec3 tone = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float k = float(i);
    float y = 0.08 + 0.07 * k + 0.045 * sin(uv.x * (3.0 + k * 0.7) + time * (0.12 + k * 0.02) + k * 1.3);
    float l = hairline(uv.y - y, 1.3) * (0.5 + 0.5 * sin(uv.x * 2.0 - time * 0.1 + k));
    line += l;
    tone += brand(k / 4.0) * l;
  }
  float fade = smoothstep(0.0, 0.35, uv.x) * smoothstep(1.0, 0.6, uv.x * 0.4 + 0.6);
  finish(mix(colorBase, tone / max(line, 0.001), clamp(line, 0.0, 1.0) * fade * 0.36));
}`;

/** Rayas (Gastos). Las rayas del poste de barbería, muy tenues, que bajan sin prisa por una esquina. */
export const BACKDROP_STRIPES = `${UTIL}
void main() {
  vec2 p = centered();
  float s = sin((p.x + p.y) * 26.0 + time * 0.35);
  float stripe = smoothstep(0.55, 1.0, s);
  float corner = smoothstep(0.35, 1.25, uv.x + (1.0 - uv.y) * 0.9);
  float drift = 0.7 + 0.3 * noise(p * 2.0 + time * 0.05);
  finish(mix(colorBase, brand(uv.x), stripe * corner * drift * 0.09));
}`;

/** Hilos (Nómina). Hebras de cabello que se mecen por el borde derecho. */
export const BACKDROP_STRANDS = `${UTIL}
void main() {
  float count = 90.0;
  float column = floor(uv.x * count);
  float seed = hash(vec2(column, 1.7));
  float sway = sin(uv.y * 2.4 + time * 0.18 + seed * 6.28) * 0.35 + sin(uv.y * 5.0 - time * 0.11) * 0.12;
  float x = fract(uv.x * count + sway) - 0.5;
  float strand = 1.0 - smoothstep(0.0, 1.1, abs(x) * canvasSize.x / count);
  float edge = smoothstep(0.62, 1.0, uv.x) * (0.4 + 0.6 * seed) * smoothstep(0.0, 0.3, uv.y);
  finish(mix(colorBase, brand(uv.y + seed * 0.3), strand * edge * 0.16));
}`;

/** Pulso (Mi pago). Anillos que se abren desde un rincón, como un latido tranquilo. */
export const BACKDROP_PULSE = `${UTIL}
void main() {
  vec2 p = centered();
  vec2 origin = vec2(0.42 * aspect(), 0.42);
  float d = length(p - origin);
  float wave = fract(d * 3.2 - time * 0.06);
  float ring = hairline(min(wave, 1.0 - wave) / 3.2, 1.6);
  float fade = exp(-d * 2.0);
  finish(mix(colorBase, brand(d), ring * fade * 0.22));
}`;

/** Constelación (Equipo y Mi cartera). Una red de puntos que se ilumina por tramos, como la gente conectada. */
export const BACKDROP_CONSTELLATION = `${UTIL}
void main() {
  vec2 p = centered();
  float cell = 0.06;
  vec2 id = floor(p / cell);
  vec2 local = fract(p / cell) - 0.5 - (hash2(id) - 0.5) * 0.5;
  vec2 d = local * cell * canvasSize.y;
  float dot2 = exp(-dot(d, d) * 0.35);
  float wave = smoothstep(0.4, 1.0, sin(p.x * 3.0 + p.y * 1.5 - time * 0.22 + hash(id) * 1.5));
  float mask = smoothstep(0.2, 1.0, uv.x * 0.7 + uv.y * 0.7);
  finish(mix(colorBase, brand(hash(id + 9.0)), dot2 * (0.25 + 0.75 * wave) * mask * 0.4));
}`;

/** Retícula (Configuración). La cuadrícula de un plano, con una luz que la barre de vez en cuando. */
export const BACKDROP_BLUEPRINT = `${UTIL}
void main() {
  vec2 p = centered();
  float size = 0.08;
  vec2 g = fract(p / size);
  vec2 toLine = min(g, 1.0 - g) * size;
  float grid = max(hairline(toLine.x, 1.0), hairline(toLine.y, 1.0));
  float sweep = exp(-pow((p.x + p.y * 0.6 - (mod(time * 0.08, 3.0) - 1.5) * aspect()) * 3.0, 2.0));
  float mask = smoothstep(0.35, 1.0, uv.y) * smoothstep(0.1, 0.8, uv.x);
  finish(mix(colorBase, brand(uv.x), grid * mask * (0.07 + 0.2 * sweep)));
}`;

export const BACKDROP_FRAGMENTS = {
  contours: BACKDROP_CONTOURS,
  aurora: BACKDROP_AURORA,
  mesh: BACKDROP_MESH,
  glints: BACKDROP_GLINTS,
  waves: BACKDROP_WAVES,
  stripes: BACKDROP_STRIPES,
  strands: BACKDROP_STRANDS,
  pulse: BACKDROP_PULSE,
  constellation: BACKDROP_CONSTELLATION,
  blueprint: BACKDROP_BLUEPRINT,
} as const;
