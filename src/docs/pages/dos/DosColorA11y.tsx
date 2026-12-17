import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { LevelChip } from "./contrastKit";
import { SCALE_MAX, measure, useCountUp, useRemeasure } from "./contrastMeasure";

/**
 * Contraste: una cita del calendario y un medidor. Cada pieza de la tarjeta se mide en vivo con el
 * tema puesto; la aguja cae en rojo, ámbar o verde. Corre sola; tocar una pieza la fija.
 */

const PIECES = [
  { id: "time", label: "Hora", token: "text-text-muted" },
  { id: "name", label: "Cliente", token: "text-text-primary" },
  { id: "service", label: "Servicio", token: "text-text-secondary" },
  { id: "status", label: "Estado", token: "text-success-text" },
] as const;
type PieceId = (typeof PIECES)[number]["id"];

const CYCLE_MS = 2200;
const CX = 120;
const CY = 124;
const R = 100;

/** Un punto del arco: t = 0 a la izquierda, 1 a la derecha. */
const at = (t: number, radius = R) => [CX - radius * Math.cos(Math.PI * t), CY - radius * Math.sin(Math.PI * t)] as const;
const arc = (from: number, to: number) => {
  const [x1, y1] = at(from);
  const [x2, y2] = at(to);
  return `M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`;
};

const ZONES = [
  { from: 0, to: 3, cls: "stroke-destructive" },
  { from: 3, to: 4.5, cls: "stroke-warning" },
  { from: 4.5, to: SCALE_MAX, cls: "stroke-success" },
] as const;

function Gauge({ ratio }: { ratio: number }) {
  const value = useCountUp(ratio);
  const t = Math.min(ratio, SCALE_MAX) / SCALE_MAX;
  const zone = ratio < 3 ? 0 : ratio < 4.5 ? 1 : 2;
  return (
    <div className="relative w-full max-w-[320px]">
      <svg viewBox="0 0 240 140" className="w-full overflow-visible" aria-hidden>
        {ZONES.map((item, index) => (
          <path
            key={item.cls}
            d={arc(item.from / SCALE_MAX + 0.004, item.to / SCALE_MAX - 0.004)}
            className={cn(item.cls, "fill-none transition-opacity duration-500")}
            strokeWidth={16}
            strokeLinecap="round"
            opacity={index === zone ? 1 : 0.22}
          />
        ))}
        {[4.5, 7].map((mark) => {
          const [x, y] = at(mark / SCALE_MAX, R + 20);
          return (
            <text key={mark} x={x} y={y} textAnchor="middle" className="fill-text-muted text-[10px] font-semibold">
              {mark === 7 ? "AAA" : "AA"}
            </text>
          );
        })}
        <g className="transition-transform duration-700 ease-out-expo motion-reduce:transition-none" style={{ transform: `rotate(${t * 180 - 90}deg)`, transformOrigin: `${CX}px ${CY}px` }}>
          <line x1={CX} y1={CY} x2={CX} y2={CY - R + 6} className="stroke-text-primary" strokeWidth={4} strokeLinecap="round" />
        </g>
        <circle cx={CX} cy={CY} r={9} className="fill-text-primary" />
      </svg>
      <div className="-mt-2 flex items-end justify-center gap-2">
        <span className="font-heading text-6xl font-bold leading-none tabular-nums text-text-primary">{value.toFixed(1)}</span>
        <span className="pb-1 text-sm text-text-muted">: 1</span>
      </div>
    </div>
  );
}

interface PieceProps {
  id: PieceId;
  active: boolean;
  onPick: (id: PieceId) => void;
  register: (id: PieceId) => (node: HTMLElement | null) => void;
  className?: string;
  children: React.ReactNode;
}

function Piece({ id, active, onPick, register, className, children }: PieceProps) {
  return (
    <button
      type="button"
      onClick={() => onPick(id)}
      aria-pressed={active}
      className={cn(
        "max-w-full rounded-lg text-left outline outline-2 outline-offset-4 transition-[outline-color] duration-300 focus-visible:outline-ring",
        active ? "outline-primary" : "outline-transparent hover:outline-border"
      )}
    >
      <span ref={register(id)} className={cn("block truncate", className)}>
        {children}
      </span>
    </button>
  );
}

export function ContrastGauge() {
  const nodes = React.useRef<Partial<Record<PieceId, HTMLElement | null>>>({});
  const [ratios, setRatios] = React.useState<Partial<Record<PieceId, number>>>({});
  const [active, setActive] = React.useState<PieceId>("time");
  const [pinned, setPinned] = React.useState(false);
  const [hover, setHover] = React.useState(false);

  useRemeasure(() => {
    const next: Partial<Record<PieceId, number>> = {};
    for (const piece of PIECES) {
      const node = nodes.current[piece.id];
      if (node) next[piece.id] = measure(node).ratio;
    }
    setRatios(next);
  });

  React.useEffect(() => {
    if (pinned || hover || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActive((prev) => PIECES[(PIECES.findIndex((piece) => piece.id === prev) + 1) % PIECES.length].id);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [pinned, hover]);

  const pick = (id: PieceId) => {
    setActive(id);
    setPinned(true);
  };
  const register = (id: PieceId) => (node: HTMLElement | null) => {
    nodes.current[id] = node;
  };
  const piece = PIECES.find((item) => item.id === active) ?? PIECES[0];
  const ratio = ratios[active] ?? 0;

  return (
    <GlowCard className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      {/* La cita, como en la agenda. */}
      <div className="flex min-h-[340px] min-w-0 items-center justify-center bg-surface-subtle/40 p-6 sm:p-10">
        <article className="relative flex w-full max-w-[300px] flex-col gap-2.5 overflow-hidden rounded-2xl border border-border bg-surface p-4 pl-6 shadow-premium">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1.5 bg-success" />
          <Piece id="time" active={active === "time"} onPick={pick} register={register} className="text-xs font-medium text-text-muted">
            10:30 – 11:15
          </Piece>
          <Piece id="name" active={active === "name"} onPick={pick} register={register} className="font-heading text-lg font-bold text-text-primary">
            Santiago Pérez
          </Piece>
          <Piece id="service" active={active === "service"} onPick={pick} register={register} className="text-sm text-text-secondary">
            Corte + barba · Mateo
          </Piece>
          <span className="pt-1">
            <Piece id="status" active={active === "status"} onPick={pick} register={register} className="rounded-full bg-success/10 px-2.5 py-1 text-xs font-semibold text-success-text">
              <span className="inline-flex items-center gap-1.5">
                <ThemaIcon name="success" className="size-3.5" />
                Confirmada
              </span>
            </Piece>
          </span>
        </article>
      </div>

      {/* El medidor. */}
      <div className="flex min-w-0 flex-col items-center justify-center gap-4 border-t border-border/50 p-6 sm:p-10 md:border-l md:border-t-0">
        <div key={active} className="dos-rise flex items-center gap-2">
          <span className="text-sm font-semibold text-text-primary">{piece.label}</span>
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-text-secondary">{piece.token}</code>
        </div>
        <Gauge ratio={ratio} />
        <LevelChip ratio={ratio} className="px-3 py-1 text-xs" />
        <div className="flex gap-1.5" aria-hidden>
          {PIECES.map((item) => (
            <span key={item.id} className={cn("size-1.5 rounded-full transition-[transform,background-color] duration-300", item.id === active ? "scale-150 bg-primary" : "bg-border")} />
          ))}
        </div>
      </div>
    </GlowCard>
  );
}
