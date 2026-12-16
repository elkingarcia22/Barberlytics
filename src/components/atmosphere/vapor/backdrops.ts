/**
 * Los fondos de módulo. Cada módulo lleva su propia idea, distinta del vapor, con una sola regla:
 * premium y sutil. Nada de puntos ni piezas grandes: luz suave, brillos y texturas finas que se
 * leen como el material de la página, no como un dibujo encima. Todas se mueven solas, despacio,
 * y responden al cursor con un brillo leve. Comparten el motor de `Vapor`: colores del tema,
 * pausa fuera de pantalla y quietud con «reducir movimiento».
 *
 * Calendario (techo) y Clientes (halo) siguen con el vapor.
 */

const UTIL = `
float aspect() {
  return canvasSize.x / canvasSize.y;
}

/* Una línea fina, px píxeles de grosor, a d unidades (en alto del lienzo) de distancia. */
float hairline(float d, float px) {
  return 1.0 - smoothstep(0.0, px, abs(d) * canvasSize.y);
}

/* Cuánto está p cerca del cursor, en un radio r; 0 si el cursor está fuera. En claro, el tono
   de marca sobre un fondo claro pesa más, así que la luz del cursor se queda en la mitad. */
float near(vec2 p, float r) {
  vec2 d = p - pointer;
  return exp(-dot(d, d) / (r * r)) * pointerActive * mix(0.5, 1.0, dark);
}

/* Dónde está la luz: el cursor si está dentro; si no, un punto que vaga despacio por arriba. */
vec2 lightAt(vec2 rest, float drift) {
  vec2 wander = rest + vec2(sin(time * 0.11), cos(time * 0.09)) * drift;
  return mix(wander, pointer, pointerActive);
}
`;

/** Seda (Métricas). Pliegues de satén que respiran; el cursor les saca un brillo, como luz sobre tela. */
export const BACKDROP_SILK = `${UTIL}
void main() {
  vec2 p = centered();
  float folds = sin(p.x * 2.2 + p.y * 1.4 + sin(p.y * 2.6 - time * 0.16) * 1.2 + time * 0.08);
  folds += 0.5 * sin(p.x * 4.1 - p.y * 2.3 + time * 0.12);
  float satin = smoothstep(0.6, 1.5, folds);
  vec2 light = lightAt(vec2(0.3 * aspect(), 0.3), 0.15);
  float sheen = exp(-dot(p - light, p - light) * 3.5) * mix(0.5, 1.0, dark);
  float body = satin * (0.05 + 0.1 * sheen) + sheen * 0.025;
  finish(mix(colorBase, brand(0.35 + folds * 0.15), body));
}`;

/** Aurora (Fidelización). Cortinas de luz que cuelgan del techo y ondean; donde pasa el cursor la cortina se enciende. */
export const BACKDROP_AURORA = `${UTIL}
void main() {
  vec2 p = centered();
  float x = uv.x * 3.0;
  float top = 0.62 + 0.12 * noise(vec2(x * 0.8 + time * 0.12, 1.0)) + 0.05 * sin(x * 2.0 + time * 0.3);
  float curtain = smoothstep(top - 0.02, top + 0.22, uv.y) * smoothstep(1.02, top + 0.12, uv.y);
  float rays = 0.45 + 0.55 * noise(vec2(uv.x * 60.0 + noise(vec2(uv.x * 4.0, time * 0.2)) * 6.0, time * 0.35));
  float lit = near(vec2(p.x, pointer.y), 0.35) * smoothstep(0.0, 0.5, uv.y);
  float body = curtain * rays * (0.13 + 0.25 * lit);
  vec3 tone = brand(fract(uv.x * 0.9 + time * 0.03) + (uv.y - top) * 0.6);
  finish(mix(colorBase, tone, clamp(body, 0.0, 1.0)));
}`;

/** Vitrina (Servicios). Un haz de luz cálida entra en diagonal desde arriba y se mueve despacio, como en un escaparate; el cursor lo inclina. */
export const BACKDROP_SHOWCASE = `${UTIL}
void main() {
  vec2 p = centered();
  vec2 source = vec2(-0.55 * aspect(), 0.62);
  vec2 aim = lightAt(vec2(0.2 * aspect(), -0.1), 0.2);
  vec2 axis = normalize(aim - source);
  vec2 rel = p - source;
  float along = dot(rel, axis);
  float across = abs(dot(rel, vec2(-axis.y, axis.x)));
  float beam = exp(-pow(across / (0.08 + along * 0.22), 2.0)) * smoothstep(0.0, 0.25, along) * exp(-along * 0.9);
  float motes = 0.85 + 0.15 * noise(vec2(along * 6.0 - time * 0.2, across * 14.0));
  finish(mix(colorBase, brand(0.3 + along * 0.2), beam * motes * 0.13));
}`;

/** Metal cepillado (Productos). Una veta finísima, como el acabado de una máquina de afeitar; el reflejo sigue al cursor. */
export const BACKDROP_BRUSHED = `${UTIL}
void main() {
  vec2 p = centered();
  float grain = noise(vec2(p.x * 2.0, p.y * 900.0)) * 0.6 + noise(vec2(p.x * 6.0, p.y * 320.0)) * 0.4;
  vec2 light = lightAt(vec2(0.25 * aspect(), 0.32), 0.25);
  vec2 d = (p - light) * vec2(0.35, 1.6);
  float reflection = exp(-dot(d, d) * 5.0) * mix(0.5, 1.0, dark);
  float body = (0.02 + 0.16 * reflection) * (0.55 + 0.45 * grain) + reflection * 0.03;
  finish(mix(colorBase, brand(0.5 + (grain - 0.5) * 0.4), body));
}`;

/** Hilos de luz (Transacciones). Tres hilos de luz finísimos que cruzan la página despacio, como un flujo; brillan más cerca del cursor. */
export const BACKDROP_THREADS = `${UTIL}
void main() {
  vec2 p = centered();
  float body = 0.0;
  vec3 tone = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float y = -0.12 + k * 0.17 + 0.09 * sin(p.x * (1.3 + k * 0.4) + time * (0.12 + k * 0.03) + k * 2.0) + 0.04 * sin(p.x * 3.1 - time * 0.07 + k);
    float dist = abs(p.y - y);
    float core = hairline(dist, 1.0);
    float glow = exp(-dist * 38.0);
    float lit = near(vec2(p.x, y), 0.25);
    float line = core * (0.18 + 0.4 * lit) + glow * (0.05 + 0.1 * lit);
    body += line;
    tone += brand(k / 2.0 + p.x * 0.15) * line;
  }
  finish(mix(colorBase, tone / max(body, 0.001), clamp(body, 0.0, 1.0)));
}`;

/** Gradiente vivo (Gastos). Un degradado de marca que gira despacio en una esquina, como una luz de neón detrás del vidrio. */
export const BACKDROP_HALO_RING = `${UTIL}
void main() {
  vec2 p = centered();
  vec2 center = lightAt(vec2(0.42 * aspect(), 0.5), 0.08);
  vec2 d = p - center;
  float angle = atan(d.y, d.x) / 6.2831853 + 0.5;
  float sweep = fract(angle + time * 0.025);
  float soft = exp(-length(d) * 2.4);
  float tone = 0.5 + 0.5 * sin(sweep * 6.2831853);
  finish(mix(colorBase, brand(sweep), soft * (0.06 + 0.06 * tone)));
}`;

/** Luz de borde (Nómina). Una línea de luz recorre el borde de arriba como el filo de un mostrador iluminado; se acerca a donde está el cursor. */
export const BACKDROP_EDGE_LIGHT = `${UTIL}
void main() {
  vec2 p = centered();
  float x = mix(0.5 + 0.3 * sin(time * 0.1), pointer.x / aspect() + 0.5, pointerActive);
  float spread = exp(-pow((uv.x - x) * 2.2, 2.0));
  float edge = exp(-(1.0 - uv.y) * 14.0) * (0.25 + 0.75 * spread);
  float wash = exp(-(1.0 - uv.y) * 3.0) * spread;
  finish(mix(colorBase, brand(uv.x), edge * 0.22 + wash * 0.05));
}`;

/** Moaré (Mi pago). Dos tramas de líneas finísimas que se cruzan y crean un brillo que se desplaza, como el sello de agua de un billete. */
export const BACKDROP_MOIRE = `${UTIL}
void main() {
  vec2 p = centered();
  vec2 light = lightAt(vec2(0.3 * aspect(), 0.25), 0.2);
  float a = sin(length(p - vec2(-0.4 * aspect(), 0.6)) * 260.0);
  float b = sin(length(p - light - vec2(0.3, 0.2)) * 255.0 + time * 0.6);
  float interference = smoothstep(0.6, 1.0, a * b);
  float fade = exp(-dot(p - light, p - light) * 2.5);
  finish(mix(colorBase, brand(0.5 + 0.3 * a), interference * fade * 0.07));
}`;

/**
 * Rayo de luz (Equipo y Mi cartera). Un rayo de sol de tarde en la barbería que sigue al cursor.
 * El cabello que cae al mover el cursor no va aquí: lo pinta `HairTrail`, que `Vapor` monta con
 * esta forma (ver `SHAPES_WITH_HAIR`).
 */
export const BACKDROP_LIGHT_RAY = `${UTIL}
void main() {
  vec2 p = centered();
  vec2 light = lightAt(vec2(0.28 * aspect(), 0.22), 0.2);
  float shaft = exp(-pow((p.x - light.x + (p.y - light.y) * 0.45) * 2.2, 2.0)) * smoothstep(-0.6, 0.5, p.y);
  float motes = 0.85 + 0.15 * noise(vec2(p.x * 3.0 - time * 0.05, p.y * 6.0 + time * 0.04));
  finish(mix(colorBase, brand(0.4 + p.x * 0.2), shaft * motes * 0.075));
}`;

/** Rejilla fina (Configuración). Una cuadrícula de un píxel apenas visible que solo se revela, muy suave, alrededor del cursor. */
export const BACKDROP_FINE_GRID = `${UTIL}
void main() {
  vec2 p = centered();
  vec2 light = lightAt(vec2(0.3 * aspect(), 0.3), 0.25);
  float glow = exp(-dot(p - light, p - light) * 7.0);
  float size = 0.04;
  vec2 g = fract(p / size);
  vec2 toLine = min(g, 1.0 - g) * size;
  float grid = max(hairline(toLine.x, 0.8), hairline(toLine.y, 0.8));
  float body = grid * (0.03 + 0.16 * glow * mix(0.5, 1.0, dark)) + glow * 0.025;
  finish(mix(colorBase, brand(uv.x * 0.5 + 0.25), body));
}`;

export const BACKDROP_FRAGMENTS = {
  silk: BACKDROP_SILK,
  aurora: BACKDROP_AURORA,
  showcase: BACKDROP_SHOWCASE,
  brushed: BACKDROP_BRUSHED,
  threads: BACKDROP_THREADS,
  neon: BACKDROP_HALO_RING,
  edge: BACKDROP_EDGE_LIGHT,
  moire: BACKDROP_MOIRE,
  hair: BACKDROP_LIGHT_RAY,
  grid: BACKDROP_FINE_GRID,
} as const;
