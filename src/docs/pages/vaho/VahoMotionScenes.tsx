import * as React from "react";
import { VAHO_PATH, VAHO_STROKE } from "../../components/vahoLogoSvg";
import { Ink, SmokeFilter, type SceneProps } from "./VahoMotionKit";
import { MARK_STROKE, bell, easeInOut, easeOut, lerp, pointAt, rand, seg, useSize, useSvgId } from "./vahoMotionMath";

/**
 * Las cinco escenas de movimiento de la marca que no usan el fondo de vapor. Cada una es una función
 * del tiempo (0–1) con tres tiempos; el humo, el vaho y las gotas salen del propio logo.
 */

/** Las dos mitades del trazo, las dos desde el vértice. */
const HALF_LEFT = "M32 53 L15 20 C12 14, 18 11, 15 6";
const HALF_RIGHT = "M32 53 L49 20 C52 14, 46 11, 49 6";
const HALVES = [HALF_LEFT, HALF_RIGHT] as const;
/** Las puntas de las volutas, de donde sale el humo. */
const TIPS = [
  { x: 15, y: 6, side: -1 },
  { x: 49, y: 6, side: 1 },
] as const;
const VERTEX = { x: 32, y: 53 };
const LIGHT = "var(--color-brand-gradient-from)";
const MID = "var(--color-brand-gradient-via)";

function Canvas({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 size-full">
      {children}
    </svg>
  );
}

/** Dónde cae el isotipo en el escenario: lado, escala y esquina (el lienzo de la V mide 64). */
function markBox(w: number, h: number, max: number, cy = 0.5) {
  const s = Math.min(max, w * 0.42);
  return { s, k: s / 64, x: w / 2 - s / 2, y: h * cy - s / 2 };
}

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/* ── 01 · Trazo ─────────────────────────────────────────────────────────────────────── */

/** Lo más sencillo: una luz en el vértice, el trazo sube por los dos brazos y la punta se apaga. */
export function TraceScene({ t, w, h }: SceneProps) {
  const id = useSvgId("trz");
  const { k, x, y } = markBox(w, h, 136);
  const glow = easeOut(seg(t, 0, 0.25));
  const draw = easeInOut(seg(t, 0.12, 0.78));
  const settle = easeOut(seg(t, 0.74, 1));
  const drawing = draw > 0 ? 1 : 0;
  return (
    <Canvas w={w} h={h}>
      <defs>
        <Ink id={id} top={1 - settle} />
        <filter id={`${id}b`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <circle cx={VERTEX.x} cy={VERTEX.y} r={5 + 9 * glow} fill={MID} opacity={0.5 * glow * (1 - settle)} filter={`url(#${id}b)`} />
        {HALVES.map((d) => (
          <path key={d} d={d} pathLength={1} stroke={`url(#${id})`} strokeDasharray="1.02 2" strokeDashoffset={1 - draw} opacity={drawing} {...MARK_STROKE} />
        ))}
        {HALVES.map((d) => {
          const head = pointAt(d, draw);
          return <circle key={d} cx={head.x} cy={head.y} r={2.2} fill={LIGHT} opacity={drawing * (1 - settle)} />;
        })}
      </g>
    </Canvas>
  );
}

/* ── 02 · Retícula ──────────────────────────────────────────────────────────────────── */

const GRID_LINES = range(9).map((index) => index * 8);
/** Los puntos por los que pasa el trazo y los tiradores de sus dos curvas. */
const NODES = [
  { x: 15, y: 6 },
  { x: 15, y: 20 },
  { x: 32, y: 53 },
  { x: 49, y: 20 },
  { x: 49, y: 6 },
] as const;
const HANDLES = [
  { x: 18, y: 11, to: 0 },
  { x: 12, y: 14, to: 1 },
  { x: 52, y: 14, to: 3 },
  { x: 46, y: 11, to: 4 },
] as const;
const RULE = "hsl(var(--foreground))";

/** Aparece la retícula de 8, se marcan los nodos, el trazo coge su grosor y la retícula se va en humo. */
export function GridScene({ t, w, h }: SceneProps) {
  const id = useSvgId("grd");
  const { k, x, y } = markBox(w, h, 152);
  const gridIn = seg(t, 0, 0.26);
  const guide = easeInOut(seg(t, 0.26, 0.5));
  const weight = easeInOut(seg(t, 0.46, 0.7));
  const vapor = easeOut(seg(t, 0.72, 1));
  const smoke = vapor > 0 ? `url(#${id}s)` : undefined;
  const lift = `translate(0 ${-10 * vapor})`;
  return (
    <Canvas w={w} h={h}>
      <defs>
        <Ink id={id} top={1 - vapor} />
        <SmokeFilter id={`${id}s`} scale={18 * vapor} blur={1.8 * vapor} frequency={0.06} />
      </defs>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <g filter={smoke} opacity={1 - vapor} transform={lift}>
          {GRID_LINES.map((at, index) => {
            const far = Math.abs(index - 4) / 4;
            const a = seg(gridIn, far * 0.6, far * 0.6 + 0.4) * 0.24;
            return (
              <g key={at} stroke={RULE} strokeWidth={0.35} opacity={a}>
                <line x1={at} y1={0} x2={at} y2={64} />
                <line x1={0} y1={at} x2={64} y2={at} />
              </g>
            );
          })}
        </g>
        <path d={VAHO_PATH} pathLength={1} fill="none" stroke={LIGHT} strokeWidth={0.7} strokeLinecap="round" strokeDasharray="1.02 2" strokeDashoffset={1 - guide} opacity={guide > 0 ? 1 - weight : 0} />
        <path d={VAHO_PATH} stroke={`url(#${id})`} {...MARK_STROKE} strokeWidth={lerp(0.7, VAHO_STROKE, weight)} opacity={weight > 0 ? 1 : 0} />
        <g filter={smoke} opacity={1 - vapor} transform={lift}>
          {HANDLES.map((handle, index) => {
            const a = seg(t, 0.3 + index * 0.03, 0.4 + index * 0.03);
            const node = NODES[handle.to];
            return (
              <g key={index} opacity={a}>
                <line x1={node.x} y1={node.y} x2={handle.x} y2={handle.y} stroke={LIGHT} strokeWidth={0.4} />
                <circle cx={handle.x} cy={handle.y} r={1} fill={LIGHT} />
              </g>
            );
          })}
          {NODES.map((node, index) => {
            const side = 3.2 * easeOut(seg(t, 0.2 + index * 0.04, 0.32 + index * 0.04));
            return <rect key={index} x={node.x - side / 2} y={node.y - side / 2} width={side} height={side} fill="hsl(var(--background))" stroke={LIGHT} strokeWidth={0.6} />;
          })}
        </g>
      </g>
    </Canvas>
  );
}

/* ── 03 · Bocanada ──────────────────────────────────────────────────────────────────── */

const PUFFS = 13;

/** La V se calienta desde la base, de las volutas sale una bocanada de humo y se disuelve. */
export function PuffScene({ t, w, h }: SceneProps) {
  const id = useSvgId("puf");
  const { k, x, y } = markBox(w, h, 120, 0.64);
  const heat = seg(t, 0, 0.26);
  const run = easeInOut(seg(t, 0.04, 0.3));
  const breathe = 1 + 0.035 * bell(heat);
  return (
    <Canvas w={w} h={h}>
      <defs>
        <Ink id={id} />
        <SmokeFilter id={`${id}s`} scale={9} blur={1.4} frequency={0.07} />
        <filter id={`${id}b`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <g filter={`url(#${id}s)`}>
          {TIPS.flatMap((tip) =>
            range(PUFFS).map((index) => {
              const start = 0.24 + index * 0.028;
              const u = seg(t, start, start + 0.4);
              const curl = Math.sin(u * 5 + rand(index, tip.x) * 6) * 5 * u;
              const lean = 7 * u * u * (rand(index, 5) - 0.3) * tip.side;
              const rise = (32 + 14 * rand(index, 7)) * easeOut(u);
              return <circle key={`${tip.x}-${index}`} cx={tip.x + curl + lean} cy={tip.y - rise} r={2.4 + 9 * u} fill={LIGHT} opacity={0.3 * bell(u) ** 0.8} />;
            })
          )}
        </g>
        <circle cx={VERTEX.x} cy={VERTEX.y} r={11} fill={MID} opacity={0.7 * bell(heat) + 0.14 * bell(seg(t, 0.2, 0.8))} filter={`url(#${id}b)`} />
        <g transform={`translate(${VERTEX.x} ${VERTEX.y}) scale(${breathe}) translate(${-VERTEX.x} ${-VERTEX.y})`}>
          <path d={VAHO_PATH} stroke={`url(#${id})`} {...MARK_STROKE} />
          {HALVES.map((d) => (
            <path key={d} d={d} pathLength={1} fill="none" stroke={LIGHT} strokeWidth={VAHO_STROKE * 0.5} strokeLinecap="round" strokeDasharray="0.24 2" strokeDashoffset={-(run * 1.24 - 0.24)} opacity={0.9 * bell(run)} />
          ))}
        </g>
      </g>
    </Canvas>
  );
}

/* ── 04 · Condensa ──────────────────────────────────────────────────────────────────── */

const DROPS = 96;
const WORD = ["v", "a", "h", "o"] as const;

/** Vapor suelto por todo el escenario se junta en la V como gotas que se funden; luego condensa el nombre. */
export function CondenseScene({ t, w, h }: SceneProps) {
  const id = useSvgId("cnd");
  const [wordRef, word] = useSize<HTMLSpanElement>();
  const s = Math.min(100, w * 0.26);
  const k = s / 64;
  const gap = s * 0.04;
  const shift = easeInOut(seg(t, 0.6, 0.8));
  const x = lerp(w / 2, w / 2 - (word.w + gap) / 2, shift) - s / 2;
  const y = h / 2 - s / 2;
  const solid = seg(t, 0.58, 0.7);
  const fadeTip = seg(t, 0.7, 0.9);
  const mist = bell(seg(t, 0.64, 1));
  return (
    <>
      <Canvas w={w} h={h}>
        <defs>
          <Ink id={id} top={1 - fadeTip} />
          <Ink id={`${id}d`} top={1} y1={y + 54 * k} y2={y + 4 * k} />
          <filter id={`${id}g`} x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
          <filter id={`${id}b`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        <ellipse cx={w / 2 + s * 0.4} cy={h / 2} rx={word.w * 0.55} ry={s * 0.42} fill={MID} opacity={0.3 * mist} filter={`url(#${id}b)`} />
        <g filter={`url(#${id}g)`} opacity={1 - seg(t, 0.64, 0.74)}>
          {range(DROPS).map((index) => {
            const r1 = rand(index, 1);
            const r2 = rand(index, 2);
            const r3 = rand(index, 3);
            const target = pointAt(VAHO_PATH, index / (DROPS - 1));
            const pull = easeInOut(seg(t, 0.28 + r3 * 0.1, 0.54 + r3 * 0.1));
            const fromX = r1 * w + Math.sin(t * 7 + index) * 10;
            const fromY = lerp(h * 0.08, h * 0.92, r2) - t * 46 * r3;
            const swirl = bell(pull) * 34 * (r1 - 0.5);
            const cx = lerp(fromX, x + target.x * k, pull) + swirl;
            const cy = lerp(fromY, y + target.y * k, pull) - swirl * 0.6;
            const r = lerp(2.6 + 5 * r2, (VAHO_STROKE * k) / 2, pull);
            return <circle key={index} cx={cx} cy={cy} r={r} fill={`url(#${id}d)`} opacity={seg(t, r1 * 0.16, r1 * 0.16 + 0.1)} />;
          })}
        </g>
        <g transform={`translate(${x} ${y}) scale(${k})`} opacity={solid}>
          <path d={VAHO_PATH} stroke={`url(#${id})`} {...MARK_STROKE} />
        </g>
      </Canvas>
      <div className="absolute inset-0 flex items-center justify-center" style={{ gap }}>
        <span className="shrink-0" style={{ width: s, height: s }} />
        <span ref={wordRef} aria-hidden className="font-heading font-semibold lowercase leading-none tracking-tight text-text-primary" style={{ fontSize: s * 0.78 }}>
          {WORD.map((letter, index) => {
            const a = easeOut(seg(t, 0.72 + index * 0.06, 0.88 + index * 0.06));
            return (
              <span key={index} className="inline-block" style={{ opacity: a, transform: `translateY(${(1 - a) * 16}px)`, filter: a < 1 ? `blur(${(1 - a) * 9}px)` : undefined }}>
                {letter}
              </span>
            );
          })}
        </span>
      </div>
    </>
  );
}

/* ── 05 · Piezas ────────────────────────────────────────────────────────────────────── */

/** Lo que el humo deja en pantalla: tokens, letra y componentes. Posición en fracciones del escenario. */
const PIECES = [
  { id: "color", x: 0.2, y: 0.27 },
  { id: "boton", x: 0.5, y: 0.17 },
  { id: "tarjeta", x: 0.8, y: 0.3 },
  { id: "letra", x: 0.14, y: 0.62 },
  { id: "interruptor", x: 0.86, y: 0.64 },
] as const;
const STREAM = 14;

function Piece({ id }: { id: (typeof PIECES)[number]["id"] }) {
  switch (id) {
    case "color":
      return (
        <span className="flex gap-1.5">
          {["--color-brand-gradient-to", "--color-brand-gradient-via", "--color-brand-gradient-from"].map((token) => (
            <span key={token} className="size-5 rounded-full border border-border/60" style={{ background: `var(${token})` }} />
          ))}
        </span>
      );
    case "boton":
      return <span className="rounded-lg bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground shadow-card">Guardar</span>;
    case "tarjeta":
      return (
        <span className="flex w-24 flex-col gap-1.5 rounded-xl border border-border/70 bg-card p-2.5 shadow-card">
          <span className="h-1.5 w-10 rounded-full bg-foreground/70" />
          <span className="h-1.5 w-16 rounded-full bg-foreground/20" />
          <span className="h-1.5 w-12 rounded-full bg-foreground/20" />
        </span>
      );
    case "letra":
      return <span className="font-heading text-3xl font-semibold leading-none text-text-primary">Aa</span>;
    case "interruptor":
      return (
        <span className="flex h-5 w-9 items-center justify-end rounded-full bg-primary p-0.5">
          <span className="size-4 rounded-full bg-primary-foreground" />
        </span>
      );
  }
}

/** La V se enciende, el humo sale de las volutas y, donde llega, cuaja en piezas del sistema. */
export function PiecesScene({ t, w, h }: SceneProps) {
  const id = useSvgId("pcs");
  const { k, x, y } = markBox(w, h, 84, 0.74);
  const heat = seg(t, 0, 0.22);
  return (
    <>
      <Canvas w={w} h={h}>
        <defs>
          <Ink id={id} />
          <SmokeFilter id={`${id}s`} scale={16} blur={2.6} frequency={0.03} />
          <filter id={`${id}b`} x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>
        </defs>
        <g filter={`url(#${id}s)`}>
          {PIECES.flatMap((piece, pieceIndex) => {
            const tip = TIPS[piece.x < 0.5 ? 0 : 1];
            const from = { x: x + tip.x * k, y: y + tip.y * k };
            const to = { x: piece.x * w, y: piece.y * h };
            const bend = { x: lerp(from.x, to.x, 0.15), y: Math.min(from.y, to.y) - 44 };
            const start = 0.16 + pieceIndex * 0.09;
            return range(STREAM).map((index) => {
              const u = seg(t, start + index * 0.01, start + index * 0.01 + 0.3);
              const e = easeInOut(u);
              const cx = (1 - e) ** 2 * from.x + 2 * (1 - e) * e * bend.x + e ** 2 * to.x;
              const cy = (1 - e) ** 2 * from.y + 2 * (1 - e) * e * bend.y + e ** 2 * to.y;
              return <circle key={`${piece.id}-${index}`} cx={cx} cy={cy} r={6 + 13 * u} fill={LIGHT} opacity={0.2 * bell(u)} />;
            });
          })}
        </g>
        <g transform={`translate(${x} ${y}) scale(${k})`}>
          <circle cx={VERTEX.x} cy={VERTEX.y} r={11} fill={MID} opacity={0.7 * bell(heat) + 0.16 * bell(seg(t, 0.15, 0.9))} filter={`url(#${id}b)`} />
          <path d={VAHO_PATH} stroke={`url(#${id})`} {...MARK_STROKE} />
        </g>
      </Canvas>
      {PIECES.map((piece, index) => {
        const start = 0.16 + index * 0.09;
        const a = easeOut(seg(t, start + 0.2, start + 0.38));
        return (
          <span
            key={piece.id}
            aria-hidden
            className="absolute flex"
            style={{
              left: `${piece.x * 100}%`,
              top: `${piece.y * 100}%`,
              opacity: a,
              transform: `translate(-50%, -50%) translateY(${(1 - a) * 12}px) scale(${lerp(0.9, 1, a)})`,
              filter: a < 1 ? `blur(${(1 - a) * 8}px)` : undefined,
            }}
          >
            <Piece id={piece.id} />
          </span>
        );
      })}
    </>
  );
}
