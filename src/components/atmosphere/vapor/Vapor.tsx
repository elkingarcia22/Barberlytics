import * as React from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { SHADER_PRELUDE, VAPOR_FRAGMENTS, type VaporShape } from "./shaders";
import { useVaporColors } from "./useVaporColors";
import { HairTrail } from "../HairTrail";

/** Formas que, además del shader, sueltan cabello al mover el cursor. */
const SHAPES_WITH_HAIR: ReadonlySet<VaporShape> = new Set<VaporShape>(["hair"]);

/**
 * Vapor: humo con los colores de marca del tema, pintado por un shader WebGL detrás del
 * contenido de un contenedor `relative`. `shape` dice dónde vive el humo (todo el contenedor,
 * un lado, un hilo que sube, una esquina…); el cursor lo remueve. Se para cuando no se ve; con
 * «reducir movimiento» pinta un solo cuadro quieto, y sin WebGL deja el gradiente del tema.
 */
const VERTEX = `
attribute vec2 position;
varying vec2 uv;
varying vec2 frame;
uniform float spread;
void main() {
  frame = position * 0.5 + 0.5;
  uv = position * 0.5 * spread + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

/**
 * Cuánto se encoge la forma cuando los bordes se dispersan: lo que nace pegado a una orilla (`side`,
 * `floor`, `corner`) se mete hacia dentro y tiene sitio para deshacerse.
 */
const DISSOLVE_SPREAD = 1.3;

/** Sin WebGL queda un gradiente: también se desvanece, para no dejar un rectángulo. */
const FALLBACK_FADE = "radial-gradient(closest-side, black 20%, transparent)";

/** Resolución y cuadros por segundo por defecto: el humo es suave, no necesita la resolución de la pantalla ni 60 cuadros. */
const DEFAULT_MAX_DPR = 1.25;
const DEFAULT_FPS = 30;

function compile(gl: WebGLRenderingContext, fragment: string): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, SHADER_PRELUDE + fragment],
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

/**
 * Una máscara de muchas paradas (curva suave) en vez de dos: con dos se nota dónde empieza a
 * desvanecerse; así la caída no tiene escalón.
 */
const SOFT_FADE = `linear-gradient(to bottom, ${[
  [1, 0], [1, 38], [0.9, 48], [0.72, 57], [0.5, 66], [0.3, 75], [0.15, 84], [0.05, 92], [0, 100],
]
  .map(([alpha, stop]) => `color-mix(in srgb, black ${alpha * 100}%, transparent) ${stop}%`)
  .join(", ")})`;

export type VaporVeil = "strong" | "soft" | "none";

export interface VaporProps {
  /** Dónde vive el humo. `full` es el de la portada; `side` el de las cabeceras. */
  shape?: VaporShape;
  /** Cuánto se aclara el centro para que el título se lea. `none` deja el shader tal cual. */
  veil?: VaporVeil;
  /**
   * Cómo termina el humo. `edges` lo deshace en jirones antes de llegar al borde: no se ve la caja y
   * se mezcla con lo que haya detrás. `bottom` es la caída suave del hero a todo el ancho, y `none`
   * llena el contenedor: solo para el fondo de una pantalla entera.
   */
  fade?: "edges" | "bottom" | "none";
  /**
   * Tope de densidad de píxeles del lienzo. Un fondo que va detrás de toda la app (casi tapado por
   * el contenido) puede pintarse a menos de 1: se ve igual y cuesta una fracción.
   */
  maxDpr?: number;
  /** Cuadros por segundo del humo. Por debajo de 30 sigue viéndose fluido porque se mueve despacio. */
  fps?: number;
  className?: string;
}

const CENTER_VEIL: Record<Exclude<VaporVeil, "none">, string> = {
  strong: "radial-gradient(58% 40% at 50% 40%, hsl(var(--background) / 0.92), hsl(var(--background) / 0.6) 55%, transparent 88%)",
  soft: "radial-gradient(52% 36% at 50% 40%, hsl(var(--background) / 0.75), transparent 82%)",
};

/** Si el elemento está en pantalla: fuera de ella el shader no gasta cuadros. */
function useInView(ref: React.RefObject<HTMLElement | null>): boolean {
  const [inView, setInView] = React.useState(true);
  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

export function Vapor({ shape = "side", veil = "none", fade = "edges", maxDpr = DEFAULT_MAX_DPR, fps = DEFAULT_FPS, className }: VaporProps) {
  const fragment = VAPOR_FRAGMENTS[shape];
  const isDispersed = fade === "edges";
  const spread = isDispersed ? DISSOLVE_SPREAD : 1;
  const wrapper = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const palette = useVaporColors();
  const reduced = useReducedMotion();
  const inView = useInView(wrapper);
  const [failed, setFailed] = React.useState(false);
  const pointer = React.useRef({ x: 0, y: 0, tx: 0, ty: 0, active: 0, targetActive: 0 });

  React.useEffect(() => {
    const node = canvas.current;
    const box = wrapper.current;
    if (!node || !box) return;
    const gl = node.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    const program = gl ? compile(gl, fragment) : null;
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
    const uPointerActive = u("pointerActive");
    gl.uniform3fv(u("colorA"), palette.from);
    gl.uniform3fv(u("colorB"), palette.to);
    gl.uniform3fv(u("colorC"), palette.via);
    gl.uniform3fv(u("colorBase"), palette.base);
    gl.uniform3fv(u("colorInk"), palette.ink);
    gl.uniform1f(u("dark"), palette.isDark ? 1 : 0);
    gl.uniform1f(u("dissolve"), isDispersed ? 1 : 0);
    gl.uniform1f(u("spread"), spread);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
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
    const interval = 1000 / Math.max(1, fps);
    let frame = 0;
    let lastPaint = -Infinity;
    const draw = (now: number) => {
      // Se salta los cuadros que sobran: el navegador pide 60 (o 120) y el humo no los necesita.
      if (!reduced && now - lastPaint < interval - 1) {
        if (inView) frame = requestAnimationFrame(draw);
        return;
      }
      lastPaint = now;
      const ptr = pointer.current;
      ptr.x += (ptr.tx - ptr.x) * 0.05;
      ptr.y += (ptr.ty - ptr.y) * 0.05;
      ptr.active += (ptr.targetActive - ptr.active) * 0.04;
      gl.uniform2f(uPointer, ptr.x * spread, ptr.y * spread);
      gl.uniform1f(uPointerActive, ptr.active);
      gl.uniform1f(uTime, reduced ? 6 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduced && inView) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      // El contexto es el mismo en cada vuelta del efecto: sin esto se acumulan programas y búferes.
      gl.deleteBuffer(buffer);
      for (const shader of gl.getAttachedShaders(program) ?? []) gl.deleteShader(shader);
      gl.deleteProgram(program);
    };
  }, [fragment, palette, reduced, inView, maxDpr, fps, isDispersed, spread]);

  // El cursor se escucha en la sección (o el contenedor): el contenido va encima del vapor y taparía el evento.
  React.useEffect(() => {
    const host = wrapper.current?.closest("section") ?? wrapper.current?.parentElement;
    if (!host) return;
    const onMove = (event: PointerEvent) => {
      const rect = wrapper.current?.getBoundingClientRect();
      if (!rect) return;
      const aspect = rect.width / Math.max(rect.height, 1);
      pointer.current.tx = ((event.clientX - rect.left) / rect.width - 0.5) * aspect;
      pointer.current.ty = 0.5 - (event.clientY - rect.top) / rect.height;
      pointer.current.targetActive = 1;
    };
    const onLeave = () => {
      pointer.current.tx = 0;
      pointer.current.ty = 0;
      pointer.current.targetActive = 0;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={wrapper}
      aria-hidden
      data-slot="vapor"
      data-shape={shape}
      className={cn("pointer-events-none absolute inset-0", className)}
      style={fade === "bottom" ? { maskImage: SOFT_FADE, WebkitMaskImage: SOFT_FADE } : undefined}
    >
      {failed ? (
        <div className="absolute inset-0 bg-brand-gradient opacity-30" style={isDispersed ? { maskImage: FALLBACK_FADE, WebkitMaskImage: FALLBACK_FADE } : undefined} />
      ) : (
        <canvas ref={canvas} className={cn("absolute inset-0 size-full", isDispersed && veil !== "none" && "opacity-45")} />
      )}
      {SHAPES_WITH_HAIR.has(shape) && <HairTrail />}
      {veil !== "none" && (
        <>
          {/* El velo: centro despejado para el título. */}
          <div className="absolute inset-0" style={{ background: CENTER_VEIL[veil] }} />
          {/* Con los bordes dispersos lo atenúa el propio lienzo: una capa lisa dibujaría el rectángulo. */}
          {!isDispersed && <div className="absolute inset-0 bg-background/50 dark:bg-background/55" />}
        </>
      )}
    </div>
  );
}
