import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { ARENA_RULES, arenaVerdict, type ArenaVerdict } from "./gesturesData";

/**
 * Quién se queda con el dedo: al apoyarlo aparece la zona de duda, a escala ×6. El primero en salir
 * de ella decide: de lado es del gesto; en vertical, de la página.
 */
const SCALE = 6;
const VIEW = { width: 480, height: 260 };
const CENTER = { x: VIEW.width / 2, y: VIEW.height / 2 };
const KEY_STEP = 2;

interface Point {
  dx: number;
  dy: number;
}

const START: Point = { dx: 0, dy: 0 };
const OPTIONS = ARENA_RULES.map((rule) => ({ value: rule.id, label: rule.label }));
const KEYS: Readonly<Record<string, Point>> = { ArrowLeft: { dx: -KEY_STEP, dy: 0 }, ArrowRight: { dx: KEY_STEP, dy: 0 }, ArrowUp: { dx: 0, dy: -KEY_STEP }, ArrowDown: { dx: 0, dy: KEY_STEP } };

export function ArenaLab() {
  const [ruleId, setRuleId] = React.useState(ARENA_RULES[0].id);
  const rule = ARENA_RULES.find((item) => item.id === ruleId) ?? ARENA_RULES[0];
  const [point, setPoint] = React.useState<Point>(START);
  const [trail, setTrail] = React.useState<readonly Point[]>([]);
  const [verdict, setVerdict] = React.useState<ArenaVerdict>("waiting");
  const origin = React.useRef<{ x: number; y: number; scale: number } | null>(null);

  const reset = () => {
    setPoint(START);
    setTrail([]);
    setVerdict("waiting");
  };
  const moveTo = (next: Point, from: ArenaVerdict) => {
    setPoint(next);
    setTrail((prev) => [...prev.slice(-60), next]);
    // Una vez decidido, no cambia hasta levantar el dedo: así funciona en la app.
    if (from === "waiting") setVerdict(arenaVerdict(rule, next.dx, next.dy));
  };
  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    origin.current = { x: event.clientX, y: event.clientY, scale: (box.width / VIEW.width) * SCALE };
    reset();
  };
  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const from = origin.current;
    if (!from) return;
    moveTo({ dx: (event.clientX - from.x) / from.scale, dy: (event.clientY - from.y) / from.scale }, verdict);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return reset();
    const step = KEYS[event.key];
    if (!step) return;
    event.preventDefault();
    moveTo({ dx: point.dx + step.dx, dy: point.dy + step.dy }, verdict);
  };

  const text = {
    waiting: trail.length ? "Todavía nadie: el movimiento es muy corto." : "Apoya el dedo en el centro y muévelo.",
    gesture: rule.winner,
    page: "La página: fue vertical, así que se desplaza.",
  }[verdict];

  return (
    <GlowCard>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <SegmentedControl
          ariaLabel="Qué hay debajo del dedo"
          size="sm"
          options={OPTIONS}
          value={ruleId}
          onChange={(value) => {
            setRuleId(value);
            reset();
          }}
        />
        <p className="text-sm text-text-muted">
          {rule.takeX} pt de lado · {rule.giveUpY} pt en vertical
        </p>
      </div>
      <svg
        viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
        role="application"
        tabIndex={0}
        aria-label="Zona para mover el dedo. Con teclado, usa las flechas; Escape empieza de nuevo."
        className="block w-full cursor-crosshair touch-none select-none border-y border-border/50 bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (origin.current = null)}
        onPointerCancel={() => (origin.current = null)}
        onKeyDown={onKeyDown}
      >
        <Zones rule={rule} verdict={verdict} />
        <polyline points={trail.map((p) => `${CENTER.x + p.dx * SCALE},${CENTER.y + p.dy * SCALE}`).join(" ")} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-primary/50" />
        <circle cx={CENTER.x + point.dx * SCALE} cy={CENTER.y + point.dy * SCALE} r="13" className="fill-primary/20 stroke-primary" strokeWidth="2.5" />
      </svg>
      <p aria-live="polite" className={cn("p-5 text-[15px] font-medium", verdict === "waiting" ? "text-text-secondary" : "text-text-primary")}>
        {text}
      </p>
    </GlowCard>
  );
}

function Zones({ rule, verdict }: { rule: (typeof ARENA_RULES)[number]; verdict: ArenaVerdict }) {
  const halfX = rule.takeX * SCALE;
  const halfY = rule.giveUpY * SCALE;
  const zone = (isWinner: boolean) => cn("transition-colors duration-normal motion-reduce:transition-none", isWinner ? "fill-primary/20" : "fill-transparent");
  return (
    <g>
      <rect x="0" y={CENTER.y - halfY} width={CENTER.x - halfX} height={halfY * 2} className={zone(verdict === "gesture")} />
      <rect x={CENTER.x + halfX} y={CENTER.y - halfY} width={CENTER.x - halfX} height={halfY * 2} className={zone(verdict === "gesture")} />
      <rect x="0" y="0" width={VIEW.width} height={CENTER.y - halfY} className={zone(verdict === "page")} />
      <rect x="0" y={CENTER.y + halfY} width={VIEW.width} height={CENTER.y - halfY} className={zone(verdict === "page")} />
      <rect x={CENTER.x - halfX} y={CENTER.y - halfY} width={halfX * 2} height={halfY * 2} rx="6" fill="none" strokeWidth="1.5" strokeDasharray="4 5" className="stroke-border-strong" />
      <g className="fill-text-secondary text-[11px] font-medium" textAnchor="middle">
        <text x={CENTER.x} y="26">La página</text>
        <text x={CENTER.x} y={VIEW.height - 16}>La página</text>
        <text x="70" y={CENTER.y + 4}>{rule.label}</text>
        <text x={VIEW.width - 70} y={CENTER.y + 4}>{rule.label}</text>
      </g>
    </g>
  );
}
