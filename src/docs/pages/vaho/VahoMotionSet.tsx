import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { VahoLogo } from "../../components/VahoLogo";
import { VAHO_PATH, VAHO_STOPS, VAHO_STROKE, VAHO_VIEWBOX } from "../../components/vahoLogoSvg";
import { GlowCard } from "../dos/DosBits";
import "./vahoMotion.css";

/**
 * Cinco movimientos más de la marca, sin el fondo de vapor: el humo es del propio logo. Dos son
 * solo del isotipo, uno lo hace respirar y dos traen el logotipo completo. Cada uno entra una vez.
 */

/** Las dos mitades del trazo, las dos desde el vértice: así la V se dibuja de abajo arriba. */
const HALF_LEFT = "M32 53 L15 20 C12 14, 18 11, 15 6";
const HALF_RIGHT = "M32 53 L49 20 C52 14, 46 11, 49 6";
/** Hilos de vapor encima de cada voluta y del centro. */
const WISPS = [
  { d: "M15 4 C12 0, 18 -3, 15 -8", i: 0 },
  { d: "M49 4 C52 0, 46 -3, 49 -8", i: 1 },
  { d: "M32 12 C29 8, 35 5, 32 0", i: 2 },
] as const;
const DROPS = 30;
const WORD = ["v", "a", "h", "o"] as const;

const useSvgId = (prefix: string) => `${prefix}${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/** El degradado de la marca en coordenadas del lienzo: sirve para cualquier trozo del trazo. */
function Ink({ id, fade = true }: { id: string; fade?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1="54" x2="0" y2="4" gradientUnits="userSpaceOnUse">
      {VAHO_STOPS.map((stop) => (
        <stop key={stop.offset} offset={stop.offset} stopColor={stop.color} stopOpacity={fade ? stop.opacity : 1} />
      ))}
    </linearGradient>
  );
}

const STROKE = { fill: "none", strokeWidth: VAHO_STROKE, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/* ── Los cinco ──────────────────────────────────────────────────────────────────────── */

function Trace({ size }: { size: number }) {
  const id = useSvgId("trace");
  return (
    <svg viewBox={VAHO_VIEWBOX} width={size} height={size} className="overflow-visible" aria-hidden>
      <defs>
        <Ink id={id} />
      </defs>
      <path d={HALF_LEFT} pathLength={1} stroke={`url(#${id})`} className="vaho-trace" {...STROKE} />
      <path d={HALF_RIGHT} pathLength={1} stroke={`url(#${id})`} className="vaho-trace" {...STROKE} />
      <circle cx={32} cy={53} r={5} fill="var(--color-brand-gradient-via)" className="vaho-spark" />
    </svg>
  );
}

function Fog({ size }: { size: number }) {
  return (
    <span className="relative inline-flex">
      <span aria-hidden className="vaho-fog-halo absolute inset-[-30%] rounded-full bg-[radial-gradient(circle,hsl(var(--primary)/0.35),transparent_65%)]" />
      <span className="vaho-fog relative inline-flex">
        <VahoLogo height={size} />
      </span>
    </span>
  );
}

function Puff({ size }: { size: number }) {
  const id = useSvgId("puff");
  const blur = useSvgId("puffblur");
  return (
    <svg viewBox={VAHO_VIEWBOX} width={size} height={size} className="overflow-visible" aria-hidden>
      <defs>
        <Ink id={id} />
        <linearGradient id={`${id}w`} x1="0" y1="6" x2="0" y2="-8" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--color-brand-gradient-from)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--color-brand-gradient-from)" stopOpacity="0" />
        </linearGradient>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
      </defs>
      <path d={VAHO_PATH} stroke={`url(#${id})`} {...STROKE} />
      <g filter={`url(#${blur})`}>
        {WISPS.map((wisp) => (
          <path key={wisp.i} d={wisp.d} fill="none" stroke={`url(#${id}w)`} strokeWidth={2.6} strokeLinecap="round" className="vaho-puff" style={{ "--i": wisp.i } as React.CSSProperties} />
        ))}
      </g>
    </svg>
  );
}

interface Drop {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

/** Puntos repartidos por el trazo, cada uno con un punto de partida fijo alrededor (ángulo áureo). */
function buildDrops(): Drop[] {
  if (typeof document === "undefined") return [];
  const node = document.createElementNS("http://www.w3.org/2000/svg", "path");
  node.setAttribute("d", VAHO_PATH);
  if (typeof node.getTotalLength !== "function") return [];
  const length = node.getTotalLength();
  return Array.from({ length: DROPS }, (_, index) => {
    const point = node.getPointAtLength((length * index) / (DROPS - 1));
    const angle = index * 2.39996;
    const reach = 26 + (index % 5) * 8;
    return { x: point.x, y: point.y, dx: Math.cos(angle) * reach, dy: Math.sin(angle) * reach + 8 };
  });
}

function Word({ size }: { size: number }) {
  return (
    <span aria-hidden className="font-heading font-semibold lowercase leading-none tracking-tight text-text-primary" style={{ fontSize: size * 0.78 }}>
      {WORD.map((letter, index) => (
        <span key={index} className="vaho-letter" style={{ "--i": index } as React.CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  );
}

function Condense({ size }: { size: number }) {
  const id = useSvgId("cond");
  const [drops] = React.useState(buildDrops);
  return (
    <span className="inline-flex items-center" style={{ gap: size * 0.04 }}>
      <svg viewBox={VAHO_VIEWBOX} width={size} height={size} className="shrink-0 overflow-visible" aria-hidden>
        <defs>
          <Ink id={id} />
          <Ink id={`${id}d`} fade={false} />
        </defs>
        <path d={VAHO_PATH} stroke={`url(#${id})`} className="vaho-settle" {...STROKE} />
        {drops.map((drop, index) => (
          <circle
            key={index}
            cx={drop.x}
            cy={drop.y}
            r={VAHO_STROKE / 2}
            fill={`url(#${id}d)`}
            className="vaho-gather"
            style={{ "--i": index, "--dx": `${drop.dx}px`, "--dy": `${drop.dy}px` } as React.CSSProperties}
          />
        ))}
      </svg>
      <Word size={size} />
    </span>
  );
}

function Mirror({ size }: { size: number }) {
  return (
    <span className="relative inline-flex overflow-hidden px-3 py-2">
      <span aria-hidden className="vaho-misted absolute inset-0 flex items-center justify-center opacity-40">
        <VahoLogo variant="wordmark" height={size} />
      </span>
      <span className="vaho-wipe relative inline-flex">
        <VahoLogo variant="wordmark" height={size} />
      </span>
      <span aria-hidden className="vaho-towel pointer-events-none absolute inset-y-0 left-0 w-full bg-[linear-gradient(100deg,transparent_35%,hsl(var(--primary-foreground)/0.25)_50%,transparent_65%)]" />
    </span>
  );
}

/* ── La sección ─────────────────────────────────────────────────────────────────────── */

type Scope = "Isotipo" | "Logo completo";

interface Move {
  id: string;
  name: string;
  scope: Scope;
  time: string;
  use: string;
  render: (size: number) => React.ReactNode;
}

const MOVES: readonly Move[] = [
  { id: "trazo", name: "Trazo", scope: "Isotipo", time: "1,4 s", use: "La V se dibuja del vértice a las volutas. Para un arranque de app o un estado vacío.", render: (s) => <Trace size={s} /> },
  { id: "empanado", name: "Empañado", scope: "Isotipo", time: "1,8 s", use: "Sale borrosa, como el espejo con vapor, y se aclara. Para pantallas de carga largas.", render: (s) => <Fog size={s} /> },
  { id: "bocanada", name: "Bocanada", scope: "Isotipo", time: "2 × 1,7 s", use: "La V ya está; de las volutas sube un hilo de vapor dos veces. Para un aviso de «listo».", render: (s) => <Puff size={s} /> },
  { id: "condensa", name: "Condensa", scope: "Logo completo", time: "2 s", use: "Gotas sueltas se juntan en la V y el nombre sale letra a letra. Para la portada o un video.", render: (s) => <Condense size={s} /> },
  { id: "espejo", name: "Espejo", scope: "Logo completo", time: "2,4 s", use: "El logo está empañado y una pasada de toalla lo deja limpio. Para el inicio de sesión.", render: (s) => <Mirror size={s} /> },
];

function MoveCard({ move, take, onReplay }: { move: Move; take: number; onReplay: () => void }) {
  const isWide = move.scope === "Logo completo";
  return (
    <GlowCard className="flex flex-col">
      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-background/60">
        <div key={take} role="img" aria-label={`Vaho, movimiento ${move.name}`}>
          {move.render(isWide ? 52 : 88)}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 border-t border-border/60 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-semibold text-text-primary">{move.name}</p>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-border/60 px-2 py-0.5 text-[11px] font-medium text-text-muted">{move.scope}</span>
        </div>
        <p className="flex-1 text-sm text-text-secondary">{move.use}</p>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-text-muted">{move.time}</span>
          <Button variant="ghost" size="sm" onClick={onReplay} aria-label={`Repetir ${move.name}`}>
            <ThemaIcon name="refresh" size="sm" />
            Repetir
          </Button>
        </div>
      </div>
    </GlowCard>
  );
}

/** Los cinco movimientos, cada uno con su repetición; «Todos otra vez» los arranca a la par. */
export function VahoMotionSet() {
  const [takes, setTakes] = React.useState<Record<string, number>>({});
  const replay = (id: string) => setTakes((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  const replayAll = () => setTakes((current) => Object.fromEntries(MOVES.map((move) => [move.id, (current[move.id] ?? 0) + 1])));
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-text-secondary">Sin fondo de vapor: el humo sale del propio logo. Todos entran una vez y, con «reducir movimiento», salen ya quietos.</p>
        <Button variant="outline" size="sm" onClick={replayAll}>
          <ThemaIcon name="refresh" size="sm" />
          Todos otra vez
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {MOVES.map((move) => (
          <MoveCard key={move.id} move={move} take={takes[move.id] ?? 0} onReplay={() => replay(move.id)} />
        ))}
      </div>
    </div>
  );
}
