import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { toRgb, useInView, useThemePalette } from "../useThemePalette";

/**
 * Propuesta B · «Poste vivo». Las franjas del poste de barbero, enormes y en diagonal, ondulan
 * como tela con los dos extremos del gradiente de marca y el fondo del tema. No hay imagen: cada
 * cuadro el shader dibuja las franjas y las dobla con ondas cruzadas; el cursor las empuja.
 * Sin WebGL (o con «reducir movimiento») queda un poste quieto en CSS.
 */
const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform vec2 canvasSize;
uniform float time;
uniform vec2 pointer;
uniform vec3 colorA;
uniform vec3 colorB;
uniform vec3 colorBase;

void main() {
  vec2 p = uv - 0.5;
  p.x *= canvasSize.x / canvasSize.y;

  // El cursor curva la tela hacia él, con fuerza que cae con la distancia.
  vec2 toPointer = p - pointer;
  float pull = exp(-dot(toPointer, toPointer) * 6.0);
  p += toPointer * pull * -0.18;

  float t = time * 0.35;
  vec2 q = p;
  q.x += 0.045 * sin(p.y * 4.0 + t) + 0.020 * sin(p.y * 9.0 - t * 1.3);
  q.y += 0.040 * sin(q.x * 5.0 - t * 0.8) + 0.018 * cos(q.x * 11.0 + t);

  // Las franjas: una diagonal que avanza como el poste al girar.
  float diag = (q.x * 0.72 + q.y) * 5.2 - time * 0.22;
  float band = fract(diag);

  // Cuatro tramos por vuelta: color A, base, color B, base. Bordes suaves, como seda.
  float soft = 0.06;
  float a = smoothstep(0.0, soft, band) * (1.0 - smoothstep(0.25 - soft, 0.25, band));
  float b = smoothstep(0.5, 0.5 + soft, band) * (1.0 - smoothstep(0.75 - soft, 0.75, band));
  vec3 color = colorBase;
  color = mix(color, colorA, a);
  color = mix(color, colorB, b);

  // Pliegues: luz y sombra según la pendiente de la onda.
  float fold = 0.5 + 0.5 * sin(q.y * 6.0 + q.x * 3.0 + t * 1.4);
  color *= 0.82 + 0.28 * fold;

  gl_FragColor = vec4(color, 1.0);
}`;

function compile(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

const MAX_DPR = 1.25;

export function PoleIntro() {
  const wrapper = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const palette = useThemePalette();
  const reduced = useReducedMotion();
  const inView = useInView(wrapper);
  const [failed, setFailed] = React.useState(false);
  const pointer = React.useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  React.useEffect(() => {
    const node = canvas.current;
    const box = wrapper.current;
    if (!node || !box) return;
    const gl = node.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    const program = gl ? compile(gl) : null;
    if (!gl || !program) {
      setFailed(true);
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uSize = u("canvasSize");
    const uTime = u("time");
    const uPointer = u("pointer");
    // El poste toma los dos extremos del gradiente de marca y el fondo de la app, atenuado
    // en claro para que el título oscuro se lea encima.
    const base = toRgb(palette.app);
    gl.uniform3fv(u("colorA"), toRgb(palette.brandFrom));
    gl.uniform3fv(u("colorB"), toRgb(palette.brandTo));
    gl.uniform3fv(u("colorBase"), base);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const { width, height } = box.getBoundingClientRect();
      node.width = Math.max(1, Math.round(width * dpr));
      node.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, node.width, node.height);
      gl.uniform2f(uSize, node.width, node.height);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);

    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const ptr = pointer.current;
      ptr.x += (ptr.tx - ptr.x) * 0.06;
      ptr.y += (ptr.ty - ptr.y) * 0.06;
      gl.uniform2f(uPointer, ptr.x, ptr.y);
      gl.uniform1f(uTime, reduced ? 4 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced && inView) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [palette, reduced, inView]);

  // El cursor se escucha en el hero entero: el contenido va encima del fondo y taparía el evento.
  React.useEffect(() => {
    const host = wrapper.current?.closest("section");
    if (!host) return;
    const onMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const aspect = rect.width / Math.max(rect.height, 1);
      pointer.current.tx = ((event.clientX - rect.left) / rect.width - 0.5) * aspect;
      pointer.current.ty = 0.5 - (event.clientY - rect.top) / rect.height;
    };
    host.addEventListener("pointermove", onMove);
    return () => host.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div ref={wrapper} aria-hidden className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
      {failed ? (
        <div className="dos-pole absolute inset-0 opacity-60" />
      ) : (
        <canvas ref={canvas} className="absolute inset-0 size-full" />
      )}
      {/* Un velo del fondo: en claro deja el poste en un tercio, en oscuro a media fuerza. */}
      <div className="absolute inset-0 bg-background/75 dark:bg-background/55" />
      <div className="absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_48%,hsl(var(--background)/0.95),transparent_80%)]" />
    </div>
  );
}
