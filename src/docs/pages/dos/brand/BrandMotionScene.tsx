import * as React from "react";
import { ARROW_GRADIENT, ARROW_PATH, BARBER_PATH, LYTICS_PATH, MARK_BOX, WORDMARK_BOX, WORD_GRADIENT } from "@/components/ui/barberlyticsLogoPaths";
import { VahoMotionRow, type MotionBeat, type SceneProps } from "../../vaho/VahoMotionKit";
import { bell, easeInOut, easeOut, pointAt, rand, seg, useSvgId } from "../../vaho/vahoMotionMath";

/**
 * «El pulso»: la animación grande del logo. Una línea late por la pantalla como en un monitor, se
 * recoge y remonta hasta ser la flecha, y el nombre entra detrás. Es una función del tiempo (0–1),
 * como las escenas de Vaho: por eso se puede parar donde sea.
 */

const FROM = "var(--color-brand-gradient-from)";
const VIA = "var(--color-brand-gradient-via)";
const TO = "var(--color-brand-gradient-to)";
const INK = "hsl(var(--foreground))";
const STOPS = [
  { offset: "0%", color: FROM },
  { offset: "52%", color: VIA },
  { offset: "100%", color: TO },
];

/** La punta de la flecha, de donde saltan las chispas. */
const TIP = { x: 489, y: 158 };
const SPARKS = Array.from({ length: 14 }, (_, index) => ({
  angle: -Math.PI / 2 + 0.5 + (rand(index) - 0.5) * 2,
  reach: 22 + 52 * rand(index, 1),
  size: 1.2 + 1.8 * rand(index, 2),
}));
const GRID_STEP = 32;
const BEAT_SHAPE = [
  [-20, 0],
  [-12, -9],
  [-5, 22],
  [4, -48],
  [12, 15],
  [20, 0],
] as const;

/** La línea del monitor: plana, con un latido cada cuarto de pantalla. */
function monitorLine(w: number, y: number) {
  const beats = [0.18, 0.42, 0.66, 0.9].map((at) => at * w);
  const points = beats.flatMap((cx) => BEAT_SHAPE.map(([dx, dy]) => `L${(cx + dx).toFixed(1)} ${(y + dy).toFixed(1)}`));
  return `M0 ${y.toFixed(1)} ${points.join(" ")} L${w} ${y.toFixed(1)}`;
}

function Gradient({ id, x1, x2, y }: { id: string; x1: number; x2: number; y: number }) {
  return (
    <linearGradient id={id} x1={x1} y1={y} x2={x2} y2={y} gradientUnits="userSpaceOnUse">
      {STOPS.map((stop) => (
        <stop key={stop.offset} offset={stop.offset} style={{ stopColor: stop.color }} />
      ))}
    </linearGradient>
  );
}

function PulseScene({ t, w, h }: SceneProps) {
  const id = useSvgId("pls");
  const k = Math.min(w * 0.74, 540) / WORDMARK_BOX.w;
  const tx = w / 2 - (WORDMARK_BOX.x + WORDMARK_BOX.w / 2) * k;
  const ty = h / 2 - (WORDMARK_BOX.y + WORDMARK_BOX.h / 2) * k;
  const lineY = ty + 210 * k;
  const line = React.useMemo(() => monitorLine(w, lineY), [w, lineY]);

  const draw = easeInOut(seg(t, 0, 0.34));
  const gather = easeInOut(seg(t, 0.3, 0.5));
  const arrow = easeInOut(seg(t, 0.36, 0.6));
  const burst = seg(t, 0.57, 0.8);
  const barber = easeOut(seg(t, 0.52, 0.8));
  const lytics = easeOut(seg(t, 0.64, 0.9));
  const shine = seg(t, 0.84, 1);
  const grid = 1 - easeOut(seg(t, 0.5, 0.82));
  const head = pointAt(line, draw, { x: 0, y: lineY });
  const arrowX = tx + (MARK_BOX.x + MARK_BOX.w / 2) * k;
  const columns = Math.ceil(w / GRID_STEP);
  const rows = Math.ceil(h / GRID_STEP);

  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 size-full">
      <defs>
        <Gradient id={`${id}a`} x1={ARROW_GRADIENT.x1} x2={ARROW_GRADIENT.x2} y={ARROW_GRADIENT.y} />
        <Gradient id={`${id}w`} x1={WORD_GRADIENT.x1} x2={WORD_GRADIENT.x2} y={WORD_GRADIENT.y} />
        <filter id={`${id}b`} x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <clipPath id={`${id}ca`}>
          <rect x={MARK_BOX.x - 3} y={MARK_BOX.y - 6} width={(MARK_BOX.w + 6) * arrow} height={MARK_BOX.h + 12} />
        </clipPath>
        <clipPath id={`${id}cb`}>
          <rect x={40} y={128} width={234 * barber} height={80} />
        </clipPath>
        <clipPath id={`${id}cl`}>
          <rect x={274} y={128} width={182 * lytics} height={80} />
        </clipPath>
        <clipPath id={`${id}logo`}>
          <path d={BARBER_PATH} />
          <path d={LYTICS_PATH} />
          <path d={ARROW_PATH} />
        </clipPath>
      </defs>

      {/* La cuadrícula del monitor: se va cuando la marca ya está. */}
      <g stroke={INK} strokeWidth={1} opacity={0.07 * grid}>
        {Array.from({ length: columns }, (_, index) => (
          <line key={`c${index}`} x1={index * GRID_STEP} y1={0} x2={index * GRID_STEP} y2={h} />
        ))}
        {Array.from({ length: rows }, (_, index) => (
          <line key={`r${index}`} x1={0} y1={index * GRID_STEP} x2={w} y2={index * GRID_STEP} />
        ))}
      </g>

      {/* El pulso cruza la pantalla y se recoge hacia donde nace la flecha. */}
      <g transform={`translate(${arrowX} 0) scale(${1 - 0.86 * gather} 1) translate(${-arrowX} 0)`} opacity={1 - gather}>
        <path d={line} pathLength={1} fill="none" stroke={VIA} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1.01 2" strokeDashoffset={1 - draw} opacity={draw > 0 ? 1 : 0} />
        <circle cx={head.x} cy={head.y} r={9} fill={FROM} opacity={0.7 * bell(draw)} filter={`url(#${id}b)`} />
        <circle cx={head.x} cy={head.y} r={3} fill={FROM} opacity={draw > 0 && draw < 1 ? 1 : 0} />
      </g>

      <g transform={`translate(${tx} ${ty}) scale(${k})`}>
        {/* La flecha se descubre de izquierda a derecha, con una luz en el frente. */}
        <path d={ARROW_PATH} fill={`url(#${id}a)`} clipPath={`url(#${id}ca)`} />
        <ellipse cx={MARK_BOX.x + MARK_BOX.w * arrow} cy={MARK_BOX.y + MARK_BOX.h / 2} rx={7} ry={34} fill={FROM} opacity={0.75 * bell(arrow)} filter={`url(#${id}b)`} />

        {/* Al llegar a la punta saltan chispas. */}
        <circle cx={TIP.x} cy={TIP.y} r={4 + 30 * easeOut(burst)} fill="none" stroke={FROM} strokeWidth={1.5} opacity={0.6 * bell(burst) * (1 - burst)} />
        {SPARKS.map((spark, index) => {
          const reach = spark.reach * easeOut(burst);
          return (
            <circle
              key={index}
              cx={TIP.x + Math.cos(spark.angle) * reach}
              cy={TIP.y + Math.sin(spark.angle) * reach + 14 * burst * burst}
              r={spark.size * (1 - burst)}
              fill={index % 3 === 0 ? TO : FROM}
              opacity={burst > 0 && burst < 1 ? 1 : 0}
            />
          );
        })}

        {/* El nombre entra detrás. */}
        <g clipPath={`url(#${id}cb)`} opacity={barber} transform={`translate(0 ${(1 - barber) * 8})`}>
          <path d={BARBER_PATH} fill={INK} />
        </g>
        <g clipPath={`url(#${id}cl)`} opacity={lytics} transform={`translate(0 ${(1 - lytics) * 8})`}>
          <path d={LYTICS_PATH} fill={`url(#${id}w)`} />
        </g>

        {/* Un brillo recorre el logo y lo cierra. */}
        <g clipPath={`url(#${id}logo)`} opacity={bell(shine)}>
          <rect x={WORDMARK_BOX.x - 60 + (WORDMARK_BOX.w + 120) * shine} y={WORDMARK_BOX.y - 10} width={46} height={WORDMARK_BOX.h + 20} fill={FROM} opacity={0.75} transform={`skewX(-18)`} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
        </g>
      </g>
    </svg>
  );
}

const BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Late la línea", time: "0 – 1,4 s", body: "Un pulso cruza la pantalla, como en un monitor." },
  { from: 0.32, title: "Se vuelve flecha", time: "1,4 – 2,5 s", body: "La línea se recoge, remonta y suelta chispas en la punta." },
  { from: 0.56, title: "Llega el nombre", time: "2,3 – 4,2 s", body: "«Barber» y «lytics» entran detrás y un brillo lo cierra." },
];

export function BrandMotionPulse() {
  return (
    <VahoMotionRow
      label="Barberlytics, movimiento El pulso"
      durationMs={4200}
      beats={BEATS}
      scene={PulseScene}
      note="Logo completo. Para el arranque de la app, la portada de una presentación o el inicio de un video."
    />
  );
}
