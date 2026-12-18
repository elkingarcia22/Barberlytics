import * as React from "react";
import { VahoLogo } from "../../components/VahoLogo";
import { VAHO_PATH, VAHO_STROKE } from "../../components/vahoLogoSvg";
import { FogFilter, Ink, SmokeFilter, type SceneProps } from "./VahoMotionKit";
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

/** Una chispa en el vértice, el trazo sube por los dos brazos con estela de humo y la punta se evapora. */
export function TraceScene({ t, w, h }: SceneProps) {
  const id = useSvgId("trz");
  const { k, x, y } = markBox(w, h, 136, 0.54);
  const spark = easeOut(seg(t, 0, 0.2));
  const draw = easeInOut(seg(t, 0.16, 0.7));
  const settle = seg(t, 0.7, 1);
  const trail = Math.min(draw, 0.3);
  const drawing = draw > 0 ? 1 : 0;
  return (
    <Canvas w={w} h={h}>
      <defs>
        <Ink id={id} top={1 - easeOut(settle)} />
        <SmokeFilter id={`${id}s`} />
        <filter id={`${id}b`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <circle cx={VERTEX.x} cy={VERTEX.y} r={5 + 12 * spark} fill={MID} opacity={0.6 * spark * (1 - 0.8 * settle)} filter={`url(#${id}b)`} />
        {range(7).map((index) => {
          const u = seg(t, 0.03 + index * 0.018, 0.3 + index * 0.018);
          const angle = lerp(0.5, 2.64, rand(index, 1));
          const reach = (10 + 12 * rand(index, 2)) * easeOut(u);
          return <circle key={index} cx={VERTEX.x + Math.cos(angle) * reach} cy={VERTEX.y - Math.sin(angle) * reach} r={0.9 + rand(index, 3)} fill={LIGHT} opacity={bell(u) * 0.9} />;
        })}
        <g filter={`url(#${id}s)`} opacity={0.34 * (1 - settle) * drawing}>
          {HALVES.map((d) => (
            <path key={d} d={d} pathLength={1} fill="none" stroke={LIGHT} strokeWidth={13} strokeLinecap="round" strokeDasharray={`${trail} 2`} strokeDashoffset={-(draw - trail)} />
          ))}
        </g>
        {HALVES.map((d) => (
          <path key={d} d={d} pathLength={1} stroke={`url(#${id})`} strokeDasharray="1.02 2" strokeDashoffset={1 - draw} opacity={drawing} {...MARK_STROKE} />
        ))}
        {HALVES.map((d) => {
          const head = pointAt(d, draw);
          const opacity = drawing * (1 - easeOut(settle));
          return (
            <g key={d} opacity={opacity}>
              <circle cx={head.x} cy={head.y} r={7} fill={LIGHT} opacity={0.55} filter={`url(#${id}b)`} />
              <circle cx={head.x} cy={head.y} r={2.6} fill={LIGHT} />
            </g>
          );
        })}
        <g filter={`url(#${id}s)`}>
          {TIPS.flatMap((tip) =>
            range(4).map((index) => {
              const u = seg(t, 0.68 + index * 0.05, 0.92 + index * 0.025);
              const sway = Math.sin(u * 4 + index * 1.7) * 4 * tip.side;
              return <circle key={`${tip.x}-${index}`} cx={tip.x + sway} cy={tip.y - 24 * easeOut(u)} r={2 + 5 * u} fill={LIGHT} opacity={0.42 * bell(u)} />;
            })
          )}
        </g>
      </g>
    </Canvas>
  );
}

/* ── 02 · Empañado ──────────────────────────────────────────────────────────────────── */

const DRIPS = [
  { at: 0.5, length: 15 },
  { at: 0.3, length: 9 },
  { at: 0.72, length: 11 },
] as const;

/** El escenario se empaña, un dedo dibuja la V en el vaho, gotea y el cristal se aclara. */
export function FogScene({ t, w, h }: SceneProps) {
  const id = useSvgId("fog");
  const { s, k, x, y } = markBox(w, h, 128, 0.48);
  const fogIn = easeOut(seg(t, 0, 0.34));
  const finger = easeInOut(seg(t, 0.34, 0.62));
  const sharp = seg(t, 0.5, 0.82);
  const clear = seg(t, 0.74, 1);
  const reach = lerp(lerp(24, Math.max(w, h) * 0.85, fogIn), s * 0.9, easeInOut(clear));
  const tip = pointAt(VAHO_PATH, finger);
  return (
    <Canvas w={w} h={h}>
      <defs>
        <Ink id={id} top={1 - sharp} />
        <FogFilter id={`${id}f`} />
        <radialGradient id={`${id}g`} cx={w / 2} cy={h / 2} r={reach} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="white" />
          <stop offset="0.55" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
          <rect width={w} height={h} fill={`url(#${id}g)`} />
        </mask>
        <filter id={`${id}b`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation={lerp(2.6, 0, sharp)} />
        </filter>
        <filter id={`${id}h`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <g mask={`url(#${id}m)`} opacity={0.95 * fogIn * (1 - easeOut(clear))}>
        <rect x={-80} y={-40} width={w + 160} height={h + 80} filter={`url(#${id}f)`} transform={`translate(${-44 * t} ${-14 * t})`} />
      </g>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <g filter={sharp < 1 ? `url(#${id}b)` : undefined} opacity={finger > 0 ? lerp(0.6, 1, sharp) : 0}>
          <path d={VAHO_PATH} pathLength={1} stroke={`url(#${id})`} strokeDasharray="1.02 2" strokeDashoffset={1 - finger} {...MARK_STROKE} />
        </g>
        {finger > 0 && finger < 1 && <circle cx={tip.x} cy={tip.y} r={9} fill={LIGHT} opacity={0.4} filter={`url(#${id}h)`} />}
        {DRIPS.map((drip, index) => {
          const u = easeOut(seg(t, 0.56 + index * 0.05, 0.84 + index * 0.05));
          const from = pointAt(VAHO_PATH, drip.at);
          const top = from.y + VAHO_STROKE / 2;
          const end = top + drip.length * u;
          return (
            <g key={drip.at} opacity={(u > 0 ? 0.6 : 0) * (1 - easeOut(clear))}>
              <line x1={from.x} y1={top} x2={from.x} y2={end} stroke={MID} strokeWidth={1.3} strokeLinecap="round" />
              <circle cx={from.x} cy={end} r={1.5} fill={LIGHT} />
            </g>
          );
        })}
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

/* ── 05 · Espejo ────────────────────────────────────────────────────────────────────── */

const PASSES = [
  { angle: 100, row: "0 0" },
  { angle: 260, row: "0 50%" },
  { angle: 100, row: "0 100%" },
] as const;
const BEADS = 16;

/** El logo está tras un cristal empañado; la toalla pasa tres veces y queda limpio, con un brillo. */
export function MirrorScene({ t, w, h }: SceneProps) {
  const id = useSvgId("mir");
  const s = Math.min(88, w * 0.24);
  const mistIn = easeOut(seg(t, 0, 0.14));
  const lift = easeOut(seg(t, 0.8, 1));
  const glint = seg(t, 0.78, 0.98);
  const passes = PASSES.map((pass, index) => ({ ...pass, u: easeInOut(seg(t, 0.2 + index * 0.17, 0.4 + index * 0.17)) }));
  const mask = passes.map((pass) => {
    const edge = lerp(-10, 110, pass.u);
    return `linear-gradient(${pass.angle}deg, transparent ${edge - 8}%, black ${edge + 8}%)`;
  });
  const maskStyle: React.CSSProperties = {
    maskImage: mask.join(", "),
    WebkitMaskImage: mask.join(", "),
    maskSize: "100% 34%",
    WebkitMaskSize: "100% 34%",
    maskPosition: PASSES.map((pass) => pass.row).join(", "),
    WebkitMaskPosition: PASSES.map((pass) => pass.row).join(", "),
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
  return (
    <>
      <div className="absolute inset-0 flex items-center justify-center">
        <VahoLogo variant="wordmark" height={s} />
      </div>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          ...maskStyle,
          opacity: mistIn * (1 - lift),
          transform: `translateY(${-12 * lift}px)`,
          background: "hsl(var(--background) / 0.55)",
          backdropFilter: "blur(9px)",
          WebkitBackdropFilter: "blur(9px)",
        }}
      >
        <Canvas w={w} h={h}>
          <defs>
            <FogFilter id={`${id}f`} seed={9} blur={5} />
          </defs>
          <rect x={-60} y={-30} width={w + 120} height={h + 60} filter={`url(#${id}f)`} opacity={0.5} transform={`translate(${-26 * t} 0)`} />
        </Canvas>
        {range(BEADS).map((index) => {
          const size = 3 + 5 * rand(index, 1);
          return (
            <span
              key={index}
              className="absolute rounded-full bg-foreground/25"
              style={{ width: size, height: size * 1.15, left: `${6 + 88 * rand(index, 2)}%`, top: `${8 + 80 * rand(index, 3)}%`, transform: `translateY(${seg(t, 0.3, 1) * 34 * rand(index, 4)}px)` }}
            />
          );
        })}
      </div>
      {passes.map((pass, index) => {
        const forward = pass.angle === 100;
        const edge = lerp(-10, 110, pass.u);
        return (
          <span
            key={index}
            aria-hidden
            className="pointer-events-none absolute h-[34%] w-[14%] bg-[linear-gradient(90deg,transparent,hsl(var(--primary)/0.4),transparent)] blur-md"
            style={{ top: `${index * 33}%`, left: `${(forward ? edge : 100 - edge) - 7}%`, opacity: bell(pass.u) }}
          />
        );
      })}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-full bg-[linear-gradient(105deg,transparent_42%,hsl(var(--foreground)/0.16)_50%,transparent_58%)]"
        style={{ transform: `translateX(${lerp(-70, 70, glint)}%)`, opacity: bell(glint) }}
      />
    </>
  );
}
