/** Puntos con los que se muestrea media V (la otra mitad es su espejo). */
export const MARK_POINTS = 20;

export const SMOKE_MARK_VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

/**
 * El humo que se condensa en la V. Cada píxel mide su distancia al trazo del logo, pero desde un
 * punto que el ruido ha empujado: al principio mucho (una nube sin forma) y al final nada (el trazo
 * limpio). Con `progress` en 1 pinta lo mismo que el SVG, así el relevo no se nota.
 * Las coordenadas son las del lienzo del logo: 64 × 64, con la y hacia abajo.
 */
export const SMOKE_MARK_FRAGMENT = `
precision highp float;
uniform vec2 center;
uniform float unit;
uniform float height;
uniform float time;
uniform float progress;
uniform float halfStroke;
uniform vec2 path[${MARK_POINTS}];
uniform vec3 colorFrom;
uniform vec3 colorVia;
uniform vec3 colorTo;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += noise(p) * amp;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    amp *= 0.5;
  }
  return sum / 0.9375;
}
float toPath(vec2 p) {
  p.x = 32.0 - abs(p.x - 32.0);
  float best = 1e6;
  for (int i = 0; i < ${MARK_POINTS - 1}; i++) {
    vec2 a = path[i];
    vec2 ab = path[i + 1] - a;
    vec2 ap = p - a;
    vec2 off = ap - ab * clamp(dot(ap, ab) / dot(ab, ab), 0.0, 1.0);
    best = min(best, dot(off, off));
  }
  return sqrt(best);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x - center.x, height - gl_FragCoord.y - center.y) / unit + 32.0;
  float loose = 1.0 - progress;

  // El humo sube y se enrosca: un ruido empuja al otro.
  vec2 flow = p * 0.022 + vec2(0.0, time * 0.32);
  vec2 curl = vec2(fbm(flow + 3.1), fbm(flow + vec2(8.7, 2.3))) - 0.5;
  vec2 push = vec2(fbm(flow * 1.7 + curl * 2.4), fbm(flow * 1.7 + curl * 2.4 + 5.2)) - 0.5;
  float d = toPath(p + (curl * 130.0 + push * 60.0) * loose);

  // La nube: ancha y deshilachada al principio, del grosor del trazo al final.
  float soft = mix(34.0, 0.55, pow(progress, 0.6));
  float wide = halfStroke + loose * loose * 9.0;
  float body = 1.0 - smoothstep(wide - min(soft, wide), wide + soft, d);
  float strands = smoothstep(0.28, 0.78, fbm(p * 0.05 + curl * 3.0 + vec2(0.0, time * 0.5)));
  body *= mix(strands, 1.0, smoothstep(0.45, 0.95, progress));

  // Un resto de humo alrededor que se va mientras la V cuaja.
  float haze = exp(-dot(p - 32.0, p - 32.0) / 5200.0) * strands * 0.34 * loose;

  float up = clamp((54.0 - p.y) / 50.0, 0.0, 1.0);
  vec3 color = up < 0.45 ? mix(colorTo, colorVia, up / 0.45) : mix(colorVia, colorFrom, (up - 0.45) / 0.55);
  float tip = up < 0.45 ? 1.0 : 1.0 - (up - 0.45) / 0.55;
  float alpha = body * mix(0.8, tip, smoothstep(0.5, 1.0, progress)) + haze;
  gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0) * smoothstep(0.0, 0.16, progress));
}`;
