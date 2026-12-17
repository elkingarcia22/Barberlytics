import * as React from "react";
import { useVaporColors } from "@/components/atmosphere/vapor/useVaporColors";
import { VAHO_STROKE } from "../../../components/vahoLogoSvg";
import { MARK_POINTS, SMOKE_MARK_FRAGMENT, SMOKE_MARK_VERTEX } from "./smokeMarkShader";

/** Lo que tarda el humo en volverse la V, en segundos de animación. */
const FORM_SECONDS = 2.1;
/** Si el navegador se atasca al cargar, cada cuadro avanza como mucho esto: la entrada no se salta trozos. */
const MAX_STEP = 0.05;
const MAX_DPR = 1.5;
/** El lienzo del logo mide 64. */
const MARK_UNITS = 64;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function build(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, SMOKE_MARK_VERTEX],
    [gl.FRAGMENT_SHADER, SMOKE_MARK_FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Media V en puntos, del rizo izquierdo al vértice, leída del propio trazo del logo. */
function sampleHalf(path: SVGPathElement): Float32Array {
  const half = path.getTotalLength() / 2;
  return Float32Array.from(
    Array.from({ length: MARK_POINTS }, (_, i) => path.getPointAtLength((half * i) / (MARK_POINTS - 1))).flatMap(({ x, y }) => [x, y])
  );
}

export interface SmokeMarkProps {
  /** El SVG del logo que hay que formar: de él salen el sitio, el tamaño y el trazo. */
  target: React.RefObject<HTMLElement | null>;
  /** El humo ya es la V. También se llama si no hay WebGL: la entrada sigue sin él. */
  onFormed: () => void;
  /**
   * Cuánto ha cuajado, de 0 (nube) a 1 (la V), llevado a mano. Con él no corre sola ni avisa:
   * el humo sigue moviéndose y la forma la pone quien arrastra.
   */
  progress?: number;
}

/** Humo que se condensa hasta ser la V de Vaho. Llena a su padre y acaba donde está `target`. */
export function SmokeMark({ target, onFormed, progress: manual }: SmokeMarkProps) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const colors = useVaporColors();
  const palette = React.useRef(colors);
  const formed = React.useRef(onFormed);
  const scrub = React.useRef(manual);
  const isManual = manual !== undefined;
  React.useEffect(() => {
    palette.current = colors;
    formed.current = onFormed;
    scrub.current = manual;
  }, [colors, onFormed, manual]);

  React.useEffect(() => {
    const node = canvas.current;
    const svg = target.current?.querySelector("svg");
    const path = svg?.querySelector("path");
    const gl = node?.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    const program = gl ? build(gl) : null;
    if (!node || !svg || !path || !gl || !program) {
      formed.current();
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = { center: at("center"), unit: at("unit"), height: at("height"), time: at("time"), progress: at("progress"), from: at("colorFrom"), via: at("colorVia"), to: at("colorTo") };
    gl.uniform1f(at("halfStroke"), VAHO_STROKE / 2);
    gl.uniform2fv(at("path"), sampleHalf(path));

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    let frame = 0;
    let elapsed = 0;
    let last = performance.now();
    const draw = (now: number) => {
      elapsed += Math.min((now - last) / 1000, MAX_STEP);
      last = now;
      // El sitio se mide en cada cuadro: la letra puede llegar tarde y mover el logo.
      const box = node.getBoundingClientRect();
      const mark = svg.getBoundingClientRect();
      const width = Math.max(1, Math.round(box.width * dpr));
      const height = Math.max(1, Math.round(box.height * dpr));
      if (node.width !== width || node.height !== height) {
        node.width = width;
        node.height = height;
        gl.viewport(0, 0, width, height);
      }
      const held = scrub.current;
      const progress = held ?? easeInOut(Math.min(elapsed / FORM_SECONDS, 1));
      gl.uniform2f(uniforms.center, (mark.left + mark.width / 2 - box.left) * dpr, (mark.top + mark.height / 2 - box.top) * dpr);
      gl.uniform1f(uniforms.unit, (mark.width / MARK_UNITS) * dpr);
      gl.uniform1f(uniforms.height, height);
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform3fv(uniforms.from, palette.current.from);
      gl.uniform3fv(uniforms.via, palette.current.via);
      gl.uniform3fv(uniforms.to, palette.current.to);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (held !== undefined || progress < 1) frame = requestAnimationFrame(draw);
      else formed.current();
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [target, isManual]);

  return <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />;
}
