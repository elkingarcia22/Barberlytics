import * as React from "react";
import { cn } from "@/lib/utils";
import type { VahoMarkId } from "./vahoMarks";

/**
 * La cuarta ronda: capas que se evaporan una tras otra. Abajo la capa firme (los tokens), y cada
 * capa de encima se deshace un poco más hasta que la última ya es vapor. El color sale del degradado
 * de marca del tema; solo se animan opacidad y transformaciones.
 */

const FROM = "var(--color-brand-gradient-from)";
const VIA = "var(--color-brand-gradient-via)";
const TO = "var(--color-brand-gradient-to)";
const WHITE = (alpha: number) => `hsl(var(--color-text-inverse-hsl) / ${alpha})`;

export type VahoLayerId = Extract<VahoMarkId, "tres" | "tres-plana" | "tres-linea" | "pila" | "capas-cristal" | "suben" | "particulas" | "ondas">;

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

function curl(x: number, bottom: number, top: number, sway: number): string {
  const third = (bottom - top) / 3;
  return `M${x} ${bottom} C${x - sway} ${bottom - third}, ${x + sway} ${bottom - third * 1.4}, ${x} ${bottom - third * 2} S${x - sway * 0.6} ${top + third * 0.4}, ${x} ${top}`;
}

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-brand`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={FROM} />
        <stop offset="0.5" stopColor={VIA} />
        <stop offset="1" stopColor={TO} />
      </linearGradient>
      <linearGradient id={`${id}-steam`} x1="0" y1="30" x2="0" y2="-4" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={VIA} />
        <stop offset="1" stopColor={FROM} stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-fade`} x1="0" y1="56" x2="0" y2="8" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={TO} />
        <stop offset="0.55" stopColor={VIA} />
        <stop offset="1" stopColor={FROM} stopOpacity="0.15" />
      </linearGradient>
      <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      {[0.7, 1.5, 2.6].map((blur, index) => (
        <filter key={blur} id={`${id}-fog${index + 1}`} x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
      ))}
    </defs>
  );
}

/** Una placa isométrica: tapa en rombo y dos cantos con el degradado. */
function Plate({ cx, cy, id, w = 22, h = 10, t = 4, glass = false }: { cx: number; cy: number; id: string; w?: number; h?: number; t?: number; glass?: boolean }) {
  const top = `${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`;
  return (
    <g strokeLinejoin="round">
      <polygon points={`${cx - w},${cy} ${cx},${cy + h} ${cx},${cy + h + t} ${cx - w},${cy + t}`} fill={VIA} opacity={0.85} />
      <polygon points={`${cx},${cy + h} ${cx + w},${cy} ${cx + w},${cy + t} ${cx},${cy + h + t}`} fill={TO} opacity={0.7} />
      <polygon points={top} fill={glass ? `url(#${id}-brand)` : FROM} />
      <polygon points={top} fill="none" stroke={WHITE(glass ? 0.6 : 0.45)} strokeWidth="0.8" />
      {glass && <polygon points={`${cx - w * 0.55},${cy - h * 0.05} ${cx},${cy - h * 0.6} ${cx + w * 0.2},${cy - h * 0.48} ${cx - w * 0.35},${cy + h * 0.08}`} fill={WHITE(0.35)} />}
    </g>
  );
}

function GhostPlate({ cx, cy, w = 22, h = 10 }: { cx: number; cy: number; w?: number; h?: number }) {
  return <polygon points={`${cx},${cy - h} ${cx + w},${cy} ${cx},${cy + h} ${cx - w},${cy}`} fill="none" stroke={VIA} strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="2.2 3" strokeLinejoin="round" />;
}

function SteamFrom({ id, animated, paths, width = 3.2 }: { id: string; animated: boolean; paths: string[]; width?: number }) {
  return (
    <g fill="none" stroke={`url(#${id}-steam)`} strokeWidth={width} strokeLinecap="round">
      {paths.map((d, i) => (
        <path key={d} d={d} className={cn(animated && "vaho-steam")} style={delay(i)} />
      ))}
    </g>
  );
}

/** 1 · La pila: cuatro placas; cada una más tenue y empañada que la de abajo, la última ya es humo. */
function Pila({ id, animated }: { id: string; animated: boolean }) {
  return (
    <>
      <ellipse cx="32" cy="54" rx="26" ry="8" fill={TO} opacity="0.5" filter={`url(#${id}-glow)`} />
      <Plate id={id} cx={32} cy={51} />
      <g opacity="0.78" filter={`url(#${id}-fog1)`}>
        <Plate id={id} cx={32} cy={38.5} />
      </g>
      <g opacity="0.45" filter={`url(#${id}-fog2)`}>
        <Plate id={id} cx={32} cy={26} />
      </g>
      <GhostPlate cx={32} cy={13.5} />
      <SteamFrom id={id} animated={animated} paths={[curl(24, 15, -6, 2.8), curl(32, 17, -10, 3.2), curl(40, 15, -5, 2.8)]} />
    </>
  );
}

/** 2 · Capas de cristal: la pila en vidrio, cada vez más empañada hacia arriba. */
function CapasCristal({ id, animated }: { id: string; animated: boolean }) {
  return (
    <>
      <circle cx="32" cy="40" r="24" fill={VIA} opacity="0.4" filter={`url(#${id}-glow)`} />
      <Plate id={id} cx={32} cy={51} glass />
      <g opacity="0.85">
        <Plate id={id} cx={32} cy={38.5} glass />
      </g>
      <g opacity="0.62" filter={`url(#${id}-fog1)`}>
        <Plate id={id} cx={32} cy={26} glass />
      </g>
      <g opacity="0.35" filter={`url(#${id}-fog3)`}>
        <Plate id={id} cx={32} cy={13.5} glass />
      </g>
      <SteamFrom id={id} animated={animated} paths={[curl(27, 9, -10, 2.4), curl(37, 8, -12, 2.6)]} width={2.6} />
    </>
  );
}

/** 3 · Las que suben: cada capa se separa más de la de abajo, se ladea y se aclara al irse. */
function Suben({ id, animated }: { id: string; animated: boolean }) {
  const layers = [
    { cy: 50, dx: 0, rot: 0, o: 1, float: 0 },
    { cy: 39, dx: 1, rot: -3, o: 0.82, float: 0 },
    { cy: 26.5, dx: -2, rot: 5, o: 0.55, float: 1 },
    { cy: 12, dx: 3, rot: -9, o: 0.28, float: 2 },
  ];
  return (
    <>
      <ellipse cx="32" cy="56" rx="24" ry="7" fill={TO} opacity="0.5" filter={`url(#${id}-glow)`} />
      {layers.map((layer, index) => (
        <g key={layer.cy} className={cn(animated && layer.float > 0 && "vaho-bob")} style={delay(layer.float)}>
          <g opacity={layer.o} transform={`rotate(${layer.rot} ${32 + layer.dx} ${layer.cy})`} filter={index > 1 ? `url(#${id}-fog${index - 1})` : undefined}>
            <Plate id={id} cx={32 + layer.dx} cy={layer.cy} w={22 - index * 1.5} h={10 - index * 0.7} />
          </g>
        </g>
      ))}
    </>
  );
}

/** 4 · Partículas: barras planas; la de abajo entera, las de encima se rompen en piezas que suben. */
const PARTICLES: ReadonlyArray<{ x: number; y: number; s: number; o: number; float?: number }> = [
  // capa 2: se rompe por la derecha
  { x: 44, y: 37, s: 5.5, o: 0.8 }, { x: 51, y: 38, s: 4.5, o: 0.6, float: 1 },
  // capa 3: queda la mitad
  { x: 26, y: 24, s: 6, o: 0.65 }, { x: 34, y: 25, s: 5, o: 0.5, float: 2 }, { x: 42, y: 23, s: 4, o: 0.4, float: 3 }, { x: 50, y: 25.5, s: 3.2, o: 0.32, float: 4 },
  // capa 4: solo piezas en el aire
  { x: 9, y: 12, s: 5, o: 0.42, float: 1 }, { x: 17, y: 10, s: 4, o: 0.34, float: 2 }, { x: 25, y: 13, s: 3.4, o: 0.3, float: 3 },
  { x: 33, y: 8, s: 3, o: 0.26, float: 4 }, { x: 41, y: 11, s: 2.6, o: 0.22, float: 5 }, { x: 48, y: 6, s: 2.2, o: 0.18, float: 6 }, { x: 55, y: 9, s: 1.8, o: 0.15, float: 7 },
];

function Particulas({ id, animated }: { id: string; animated: boolean }) {
  return (
    <>
      <ellipse cx="32" cy="50" rx="26" ry="8" fill={VIA} opacity="0.4" filter={`url(#${id}-glow)`} />
      <rect x="7" y="47" width="50" height="9" rx="4.5" fill={`url(#${id}-brand)`} />
      <rect x="7" y="35" width="35" height="9" rx="4.5" fill={`url(#${id}-brand)`} opacity="0.85" />
      <rect x="7" y="23" width="17" height="9" rx="4.5" fill={`url(#${id}-brand)`} opacity="0.65" />
      {PARTICLES.map((p, index) => (
        <g key={index} className={cn(animated && p.float && "vaho-float")} style={p.float ? delay(p.float) : undefined}>
          <rect x={p.x} y={p.y} width={p.s} height={p.s} rx={p.s * 0.3} fill={`url(#${id}-brand)`} opacity={p.o} />
        </g>
      ))}
    </>
  );
}

/** 5 · Ondas: la capa de abajo es recta; cada una de encima ondula más, hasta que la última es una voluta. */
function Ondas({ id, animated }: { id: string; animated: boolean }) {
  const lines = [
    { d: "M8 52 L56 52", w: 7, o: 1 },
    { d: "M8 40 C16 37.5, 24 42.5, 32 40 S48 37.5, 56 40", w: 6.5, o: 0.9 },
    { d: "M10 28 C17 21, 24 34, 32 27 S46 20, 54 27", w: 5.5, o: 0.75 },
    { d: "M18 15 C22 6, 30 18, 33 9 S42 3, 45 9", w: 4.5, o: 0.55 },
  ];
  return (
    <>
      <ellipse cx="32" cy="52" rx="26" ry="7" fill={TO} opacity="0.45" filter={`url(#${id}-glow)`} />
      <g fill="none" stroke={`url(#${id}-fade)`} strokeLinecap="round">
        {lines.map((line, index) => (
          <path key={line.d} d={line.d} strokeWidth={line.w} opacity={line.o} className={cn(animated && index > 1 && "vaho-steam")} style={delay(index)} />
        ))}
      </g>
      <SteamFrom id={id} animated={animated} paths={["M38 5 C35 1, 40 -2, 38 -6"]} width={3} />
    </>
  );
}

/**
 * 6 · La elegida, simplificada para logo: tres capas y nada más. Abajo la firme, en medio la misma
 * con opacidad, arriba solo su contorno. Sin humo ni brillos: tiene que aguantar a 16 px.
 */
function Tres({ id, style, inverse = false }: { id: string; style: "solid" | "flat" | "line"; inverse?: boolean }) {
  const ink = "hsl(var(--primary-foreground))";
  const w = 24;
  const h = 12;
  const t = style === "flat" ? 0 : 5;
  const rhombus = (cy: number) => `32,${cy - h} ${32 + w},${cy} 32,${cy + h} ${32 - w},${cy}`;
  const solidPlate = (cy: number) =>
    t > 0 ? (
      <>
        <polygon points={`${32 - w},${cy} 32,${cy + h} 32,${cy + h + t} ${32 - w},${cy + t}`} fill={inverse ? ink : VIA} opacity={inverse ? 0.75 : 1} />
        <polygon points={`32,${cy + h} ${32 + w},${cy} ${32 + w},${cy + t} 32,${cy + h + t}`} fill={inverse ? ink : TO} opacity={inverse ? 0.55 : 1} />
        <polygon points={rhombus(cy)} fill={inverse ? ink : `url(#${id}-brand)`} />
      </>
    ) : (
      <polygon points={rhombus(cy)} fill={inverse ? ink : `url(#${id}-brand)`} />
    );
  const top = style === "flat" ? 18 : 16;
  const mid = style === "flat" ? 32 : 30;
  const bottom = style === "flat" ? 46 : 44;
  return (
    <g strokeLinejoin="round">
      {solidPlate(bottom)}
      <g opacity="0.45">{solidPlate(mid)}</g>
      <polygon points={rhombus(top)} fill="none" stroke={inverse ? ink : VIA} strokeWidth="2.2" strokeDasharray={style === "line" ? undefined : "3.2 3.4"} strokeLinecap="round" />
    </g>
  );
}

export function VahoLayerMark({ variant, size, animated, inverse = false, className }: { variant: VahoLayerId; size: number; animated: boolean; inverse?: boolean; className?: string }) {
  const id = `vl${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn("shrink-0 overflow-visible", className)} aria-hidden>
      <Defs id={id} />
      {variant === "tres" && <Tres id={id} style="solid" inverse={inverse} />}
      {variant === "tres-plana" && <Tres id={id} style="flat" inverse={inverse} />}
      {variant === "tres-linea" && <Tres id={id} style="line" inverse={inverse} />}
      {variant === "pila" && <Pila id={id} animated={animated} />}
      {variant === "capas-cristal" && <CapasCristal id={id} animated={animated} />}
      {variant === "suben" && <Suben id={id} animated={animated} />}
      {variant === "particulas" && <Particulas id={id} animated={animated} />}
      {variant === "ondas" && <Ondas id={id} animated={animated} />}
    </svg>
  );
}
