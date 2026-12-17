import * as React from "react";
import { cn } from "@/lib/utils";
import type { VahoMarkId } from "./vahoMarks";

/**
 * La tercera ronda: cinco versiones de «la retícula que se evapora», con más oficio. El color sale
 * del degradado de marca del tema (`--color-brand-gradient-*`) y los brillos del blanco del texto
 * inverso, así que cambian con el tema. Solo se animan opacidad y transformaciones.
 */

const FROM = "var(--color-brand-gradient-from)";
const VIA = "var(--color-brand-gradient-via)";
const TO = "var(--color-brand-gradient-to)";
const WHITE = (alpha: number) => `hsl(var(--color-text-inverse-hsl) / ${alpha})`;

export type VahoGridId = Extract<VahoMarkId, "cristal" | "pixeles" | "bloques" | "trazo" | "empanada">;

interface GridMarkProps {
  variant: VahoGridId;
  size: number;
  animated: boolean;
  className?: string;
}

function curl(x: number, bottom: number, top: number, sway: number): string {
  const third = (bottom - top) / 3;
  return `M${x} ${bottom} C${x - sway} ${bottom - third}, ${x + sway} ${bottom - third * 1.4}, ${x} ${bottom - third * 2} S${x - sway * 0.6} ${top + third * 0.4}, ${x} ${top}`;
}

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** El degradado de marca, el brillo de cristal y un desenfoque, con ids propios de cada icono. */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-brand`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={FROM} />
        <stop offset="0.5" stopColor={VIA} />
        <stop offset="1" stopColor={TO} />
      </linearGradient>
      <linearGradient id={`${id}-steam`} x1="0" y1="34" x2="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={VIA} />
        <stop offset="1" stopColor={FROM} stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={WHITE(0.7)} />
        <stop offset="1" stopColor={WHITE(0)} />
      </linearGradient>
      <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
      <filter id={`${id}-fog`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
    </defs>
  );
}

/** Una celda de cristal: degradado, filo claro y brillo arriba. */
function GlassCell({ x, y, s, id, opacity = 1 }: { x: number; y: number; s: number; id: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.3} fill={`url(#${id}-brand)`} />
      <rect x={x + 0.75} y={y + 0.75} width={s - 1.5} height={s - 1.5} rx={s * 0.28} fill="none" stroke={WHITE(0.35)} strokeWidth="1" />
      <rect x={x + 3} y={y + 2.5} width={s - 6} height={s * 0.38} rx={s * 0.18} fill={`url(#${id}-shine)`} opacity="0.6" />
    </g>
  );
}

function Cristal({ id, animated }: { id: string; animated: boolean }) {
  return (
    <>
      <circle cx="28" cy="40" r="22" fill={VIA} opacity="0.45" filter={`url(#${id}-blur)`} />
      <GlassCell id={id} x={7} y={33} s={23} />
      <GlassCell id={id} x={34} y={33} s={23} opacity={0.92} />
      <GlassCell id={id} x={7} y={6} s={23} opacity={0.8} />
      {/* La cuarta ya no es pieza: queda su huella y se va en vapor. */}
      <rect x="34" y="6" width="23" height="23" rx="7" fill="none" stroke={VIA} strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="2.5 3.5" />
      <g fill="none" stroke={`url(#${id}-steam)`} strokeWidth="3.4" strokeLinecap="round">
        {[curl(40.5, 27, 2, 2.6), curl(48.5, 27, 0, 2.8), curl(54, 25, 9, 2)].map((d, i) => (
          <path key={d} d={d} className={cn(animated && "vaho-steam")} style={delay(i)} />
        ))}
      </g>
    </>
  );
}

/** 3×3: abajo firme; arriba a la derecha las piezas se parten y salen volando. */
const PIXEL_CELLS: ReadonlyArray<{ x: number; y: number; s: number; o: number; r?: number; float?: number }> = [
  // fila de abajo
  { x: 6, y: 42, s: 15, o: 1 }, { x: 24.5, y: 42, s: 15, o: 1 }, { x: 43, y: 42, s: 15, o: 1 },
  // fila del medio
  { x: 6, y: 23.5, s: 15, o: 1 }, { x: 24.5, y: 23.5, s: 15, o: 0.95 },
  { x: 43, y: 23.5, s: 7, o: 0.9 }, { x: 51, y: 31.5, s: 7, o: 0.85 }, { x: 43, y: 31.5, s: 7, o: 0.95 }, { x: 52.5, y: 21, s: 5.5, o: 0.7, r: 14, float: 1 },
  // fila de arriba
  { x: 6, y: 5, s: 15, o: 0.85 },
  { x: 24.5, y: 12.5, s: 7, o: 0.8 }, { x: 32.5, y: 12.5, s: 7, o: 0.7 }, { x: 25.5, y: 4, s: 5.5, o: 0.6, r: -10, float: 2 },
  { x: 35, y: 3, s: 4, o: 0.5, r: 20, float: 3 }, { x: 45, y: 12, s: 4.5, o: 0.55, r: 30, float: 4 },
  { x: 52, y: 8, s: 3.5, o: 0.4, r: -24, float: 5 }, { x: 47, y: 2, s: 2.8, o: 0.3, r: 40, float: 6 }, { x: 57, y: 15, s: 2.4, o: 0.3, r: 10, float: 7 },
];

function Pixeles({ id, animated }: { id: string; animated: boolean }) {
  return (
    <>
      <circle cx="26" cy="42" r="20" fill={VIA} opacity="0.4" filter={`url(#${id}-blur)`} />
      {PIXEL_CELLS.map((cell, index) => (
        <g key={index} className={cn(animated && cell.float && "vaho-float")} style={cell.float ? delay(cell.float) : undefined}>
          <rect
            x={cell.x}
            y={cell.y}
            width={cell.s}
            height={cell.s}
            rx={cell.s * 0.28}
            fill={`url(#${id}-brand)`}
            opacity={cell.o}
            transform={cell.r ? `rotate(${cell.r} ${cell.x + cell.s / 2} ${cell.y + cell.s / 2})` : undefined}
          />
        </g>
      ))}
    </>
  );
}

/** Un cubo isométrico: tapa, cara izquierda y cara derecha con tres tonos del degradado. */
function Cube({ x, y, ghost = false }: { x: number; y: number; ghost?: boolean }) {
  const w = 10;
  const h = 5.8;
  const d = 10;
  const top = `${x},${y} ${x + w},${y + h} ${x},${y + 2 * h} ${x - w},${y + h}`;
  if (ghost) return <polygon points={top} fill="none" stroke={VIA} strokeOpacity="0.5" strokeWidth="1.2" strokeDasharray="2 3" strokeLinejoin="round" />;
  return (
    <g strokeLinejoin="round">
      <polygon points={`${x - w},${y + h} ${x},${y + 2 * h} ${x},${y + 2 * h + d} ${x - w},${y + h + d}`} fill={VIA} opacity="0.82" />
      <polygon points={`${x},${y + 2 * h} ${x + w},${y + h} ${x + w},${y + h + d} ${x},${y + 2 * h + d}`} fill={TO} opacity="0.62" />
      <polygon points={top} fill={FROM} />
      <polygon points={top} fill="none" stroke={WHITE(0.55)} strokeWidth="0.7" />
      <line x1={x} y1={y + 2 * h} x2={x} y2={y + 2 * h + d} stroke={WHITE(0.3)} strokeWidth="0.6" />
    </g>
  );
}

function Bloques({ id, animated }: { id: string; animated: boolean }) {
  return (
    <>
      <ellipse cx="32" cy="50" rx="26" ry="10" fill={TO} opacity="0.45" filter={`url(#${id}-blur)`} />
      <Cube x={32} y={14} ghost />
      <Cube x={19.5} y={21.5} />
      <Cube x={44.5} y={21.5} />
      <Cube x={32} y={29} />
      <g fill="none" stroke={`url(#${id}-steam)`} strokeWidth="3.2" strokeLinecap="round">
        {[curl(28, 22, 2, 2.4), curl(33, 24, -1, 2.8), curl(37.5, 21, 4, 2.2)].map((d, i) => (
          <path key={d} d={d} className={cn(animated && "vaho-steam")} style={delay(i)} />
        ))}
      </g>
    </>
  );
}

function Trazo({ id, animated }: { id: string; animated: boolean }) {
  const nodes: Array<[number, number]> = [
    [7, 7], [30, 7], [7, 30], [30, 30], [57, 30], [7, 57], [30, 57], [57, 57], [34, 30],
  ];
  return (
    <>
      <g fill="none" stroke={`url(#${id}-brand)`} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="7" y="34" width="23" height="23" rx="7" />
        <rect x="34" y="34" width="23" height="23" rx="7" />
        <rect x="7" y="7" width="23" height="23" rx="7" />
      </g>
      {/* La cuarta celda empieza como las otras y, a media vuelta, se suelta hacia arriba. */}
      <g fill="none" stroke={`url(#${id}-steam)`} strokeWidth="3.2" strokeLinecap="round">
        <path d="M34 23 L34 25 Q34 30 39 30 L50 30 Q57 30 57 23 C57 17, 52 15, 54.5 9 S53 2, 55 0" className={cn(animated && "vaho-steam")} style={delay(0)} />
        <path d="M34 23 C34 17, 39 15, 37 9 S39 3, 37.5 0" className={cn(animated && "vaho-steam")} style={delay(1)} />
        <path d="M45.5 30 C42 24, 48 20, 45.5 13 S47 6, 46 3" className={cn(animated && "vaho-steam")} style={delay(2)} strokeWidth="2.4" />
      </g>
      <g fill={FROM}>
        {nodes.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" opacity="0.9" />
        ))}
      </g>
    </>
  );
}

function Empanada({ id, animated }: { id: string; animated: boolean }) {
  return (
    <>
      <circle cx="30" cy="38" r="24" fill={VIA} opacity="0.4" filter={`url(#${id}-blur)`} />
      <GlassCell id={id} x={7} y={33} s={23} />
      <GlassCell id={id} x={34} y={33} s={23} />
      <GlassCell id={id} x={7} y={6} s={23} opacity={0.9} />
      {/* La cuarta, empañada: la misma pieza detrás de un vidrio con vaho. */}
      <g filter={`url(#${id}-fog)`} opacity="0.55">
        <rect x="34" y="6" width="23" height="23" rx="7" fill={`url(#${id}-brand)`} />
      </g>
      <rect x="34" y="6" width="23" height="23" rx="7" fill={WHITE(0.12)} stroke={WHITE(0.3)} strokeWidth="1" />
      {/* El dedo que limpia el vidrio, y las gotas que resbalan. */}
      <path d="M37.5 22 C42 16, 48 15, 53.5 10" fill="none" stroke={`url(#${id}-brand)`} strokeWidth="3" strokeLinecap="round" />
      <g fill={WHITE(0.75)}>
        <circle cx="40" cy="25.5" r="1.3" className={cn(animated && "vaho-drip")} style={delay(0)} />
        <circle cx="51" cy="20" r="1" className={cn(animated && "vaho-drip")} style={delay(2)} />
      </g>
      <g fill="none" stroke={`url(#${id}-steam)`} strokeWidth="2.6" strokeLinecap="round">
        {[curl(41, 5, -8, 1.8), curl(50, 5, -10, 2)].map((d, i) => (
          <path key={d} d={d} className={cn(animated && "vaho-steam")} style={delay(i + 1)} />
        ))}
      </g>
    </>
  );
}

export function VahoGridMark({ variant, size, animated, className }: GridMarkProps) {
  const id = `vg${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={cn("shrink-0 overflow-visible", className)} aria-hidden>
      <Defs id={id} />
      {variant === "cristal" && <Cristal id={id} animated={animated} />}
      {variant === "pixeles" && <Pixeles id={id} animated={animated} />}
      {variant === "bloques" && <Bloques id={id} animated={animated} />}
      {variant === "trazo" && <Trazo id={id} animated={animated} />}
      {variant === "empanada" && <Empanada id={id} animated={animated} />}
    </svg>
  );
}
