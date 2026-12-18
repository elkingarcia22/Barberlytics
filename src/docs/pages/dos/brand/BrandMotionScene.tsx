import * as React from "react";
import { ARROW_GRADIENT, ARROW_PATH, BARBER_PATH, LYTICS_PATH, MARK_BOX, WORDMARK_BOX, WORD_GRADIENT } from "@/components/ui/barberlyticsLogoPaths";
import { VahoMotionRow, type MotionBeat, type SceneProps } from "../../vaho/VahoMotionKit";
import { bell, easeInOut, easeOut, pointAt, rand, seg, useSvgId } from "../../vaho/vahoMotionMath";

/**
 * «Crece»: la animación grande del logo. Unas barras suben una tras otra, una línea de tendencia
 * remonta sobre ellas contando el crecimiento, y al llegar arriba se vuelve la flecha del logo; el
 * nombre entra detrás. Es una función del tiempo (0–1), como las escenas de Vaho.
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
const BAR_COUNT = 9;
const BARS = Array.from({ length: BAR_COUNT }, (_, index) => {
  const along = index / (BAR_COUNT - 1);
  return { along, height: (0.16 + 0.84 * along ** 1.35) * (0.9 + 0.2 * rand(index, 5)) };
});
const MOTES = Array.from({ length: 22 }, (_, index) => ({ x: rand(index, 7), delay: rand(index, 8) * 0.5, size: 1 + 2 * rand(index, 9), drift: (rand(index, 10) - 0.5) * 40 }));
const GROWTH = 128;
/** Se pasa un poco y vuelve: da el rebote de lo que crece con ganas. */
const easeOutBack = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;

interface Dot {
  x: number;
  y: number;
}

/** Una curva suave que pasa cerca de cada punto: la tendencia sobre las barras. */
function trendLine(points: readonly Dot[]) {
  const [first, ...rest] = points;
  const curves = rest.slice(0, -1).map((point, index) => {
    const next = rest[index + 1];
    return `Q${point.x.toFixed(1)} ${point.y.toFixed(1)} ${((point.x + next.x) / 2).toFixed(1)} ${((point.y + next.y) / 2).toFixed(1)}`;
  });
  const last = rest[rest.length - 1];
  return `M${first.x.toFixed(1)} ${first.y.toFixed(1)} ${curves.join(" ")} L${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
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

function GrowthScene({ t, w, h }: SceneProps) {
  const id = useSvgId("grw");
  const k = Math.min(w * 0.74, 540) / WORDMARK_BOX.w;
  const tx = w / 2 - (WORDMARK_BOX.x + WORDMARK_BOX.w / 2) * k;
  const ty = h / 2 - (WORDMARK_BOX.y + WORDMARK_BOX.h / 2) * k;

  const chartW = Math.min(w * 0.72, 520);
  const chartX = (w - chartW) / 2;
  const floor = h * 0.8;
  const tall = h * 0.56;
  const step = chartW / BAR_COUNT;
  const barW = step * 0.56;
  const tops = React.useMemo(
    () => BARS.map((bar, index) => ({ x: chartX + step * index + step / 2, y: floor - tall * bar.height - 16 })),
    [chartX, step, floor, tall]
  );
  const trend = React.useMemo(() => trendLine([{ x: chartX - 6, y: floor - 10 }, ...tops, { x: chartX + chartW + 10, y: tops[tops.length - 1].y - 26 }]), [chartX, chartW, floor, tops]);

  const draw = easeInOut(seg(t, 0.14, 0.5));
  const gather = easeInOut(seg(t, 0.46, 0.64));
  const arrow = easeInOut(seg(t, 0.5, 0.7));
  const lift = easeOutBack(seg(t, 0.5, 0.76));
  const burst = seg(t, 0.66, 0.88);
  const barber = easeOut(seg(t, 0.6, 0.84));
  const lytics = easeOut(seg(t, 0.7, 0.93));
  const shine = seg(t, 0.86, 1);
  const head = pointAt(trend, draw, { x: chartX, y: floor });
  const arrowX = tx + (MARK_BOX.x + MARK_BOX.w / 2) * k;
  const arrowY = ty + (MARK_BOX.y + MARK_BOX.h / 2) * k;
  const squeeze = 1 - 0.8 * gather;

  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 size-full">
      <defs>
        <Gradient id={`${id}a`} x1={ARROW_GRADIENT.x1} x2={ARROW_GRADIENT.x2} y={ARROW_GRADIENT.y} />
        <Gradient id={`${id}w`} x1={WORD_GRADIENT.x1} x2={WORD_GRADIENT.x2} y={WORD_GRADIENT.y} />
        <linearGradient id={`${id}bar`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: FROM }} />
          <stop offset="100%" style={{ stopColor: TO, stopOpacity: 0.15 }} />
        </linearGradient>
        <filter id={`${id}b`} x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <clipPath id={`${id}ca`}>
          <rect x={MARK_BOX.x - 3} y={MARK_BOX.y - 30} width={(MARK_BOX.w + 6) * arrow} height={MARK_BOX.h + 60} />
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

      {/* Motas que suben todo el tiempo: el aire de algo que crece. */}
      {MOTES.map((mote, index) => {
        const life = seg(t, mote.delay, mote.delay + 0.5);
        return <circle key={index} cx={w * mote.x + mote.drift * life} cy={h * (1.05 - 1.1 * life)} r={mote.size} fill={index % 2 ? FROM : VIA} opacity={0.5 * bell(life)} />;
      })}

      {/* La gráfica entera se recoge hacia donde nace la flecha. */}
      <g transform={`translate(${arrowX} ${arrowY}) scale(${squeeze}) translate(${-arrowX} ${-arrowY})`} opacity={1 - gather}>
        <line x1={chartX - 10} y1={floor} x2={chartX + chartW + 10} y2={floor} stroke={INK} strokeOpacity={0.25} strokeWidth={1.5} strokeLinecap="round" />
        {BARS.map((bar, index) => {
          const grow = easeOutBack(seg(t, 0.02 + index * 0.022, 0.2 + index * 0.022));
          const height = Math.max(0, tall * bar.height * grow);
          return <rect key={index} x={chartX + step * index + (step - barW) / 2} y={floor - height} width={barW} height={height} rx={Math.min(6, barW / 2)} fill={`url(#${id}bar)`} opacity={0.35 + 0.65 * bar.along} />;
        })}
        <path d={trend} pathLength={1} fill="none" stroke={FROM} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1.01 2" strokeDashoffset={1 - draw} opacity={draw > 0 ? 1 : 0} />
        {tops.map((top, index) => {
          const pop = easeOutBack(seg(draw, (index + 0.6) / (BAR_COUNT + 1), (index + 1.6) / (BAR_COUNT + 1)));
          return <circle key={index} cx={top.x} cy={top.y} r={Math.max(0, 4 * pop)} fill="hsl(var(--background))" stroke={FROM} strokeWidth={2} />;
        })}
        <circle cx={head.x} cy={head.y} r={11} fill={FROM} opacity={0.75 * bell(draw)} filter={`url(#${id}b)`} />
        <circle cx={head.x} cy={head.y} r={4} fill={FROM} opacity={draw > 0 && draw < 1 ? 1 : 0} />
        <text x={Math.min(head.x, w - 70) - 8} y={head.y - 16} textAnchor="end" className="font-mono text-sm font-semibold" fill={FROM} opacity={bell(draw) > 0 ? Math.min(1, draw * 6) : 0}>
          +{Math.round(GROWTH * draw)}%
        </text>
      </g>

      <g transform={`translate(${tx} ${ty}) scale(${k})`}>
        {/* La flecha remonta con rebote, descubriéndose de izquierda a derecha. */}
        <g transform={`translate(0 ${(1 - lift) * 26})`}>
          <path d={ARROW_PATH} fill={`url(#${id}a)`} clipPath={`url(#${id}ca)`} />
          <ellipse cx={MARK_BOX.x + MARK_BOX.w * arrow} cy={MARK_BOX.y + MARK_BOX.h / 2} rx={7} ry={34} fill={FROM} opacity={0.75 * bell(arrow)} filter={`url(#${id}b)`} />
        </g>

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
          <rect x={WORDMARK_BOX.x - 60 + (WORDMARK_BOX.w + 120) * shine} y={WORDMARK_BOX.y - 10} width={46} height={WORDMARK_BOX.h + 20} fill={FROM} opacity={0.75} transform="skewX(-18)" style={{ transformBox: "fill-box", transformOrigin: "center" }} />
        </g>
      </g>
    </svg>
  );
}

const BEATS: readonly MotionBeat[] = [
  { from: 0, title: "Suben las barras", time: "0 – 1,2 s", body: "Una tras otra, cada una más alta que la anterior." },
  { from: 0.16, title: "La línea remonta", time: "0,6 – 2,3 s", body: "La tendencia pasa sobre las barras contando el crecimiento." },
  { from: 0.5, title: "Se vuelve el logo", time: "2,2 – 4,4 s", body: "La gráfica se recoge en la flecha, que remonta con chispas, y entra el nombre." },
];

export function BrandMotionGrowth() {
  return (
    <VahoMotionRow
      label="Barberlytics, movimiento Crece"
      durationMs={4400}
      beats={BEATS}
      scene={GrowthScene}
      note="Logo completo. Para el arranque de la app, la portada de una presentación o el inicio de un video."
    />
  );
}
