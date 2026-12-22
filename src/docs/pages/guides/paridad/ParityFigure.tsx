import * as React from "react";
import { cn } from "@/lib/utils";
import { allMobileInfo, CLASE_LABEL, type Clase } from "../../../mobile/mobilePlatform";
import { CLASSES } from "../../mobile/mobileData";
import { DESTINATION_LABEL, parityFlow, type Destination } from "./parityFlow";

/** De cómo llega cada pieza a dónde termina. Cada franja es un filtro: al tocarla, la lista de abajo queda con esas. */

export type ParityFilter = Clase | `destino-${Destination}`;

const HEIGHT = 360;
const WIDTH = 100;
const FLOW = parityFlow(allMobileInfo(), CLASSES.map((item) => item.clase), { height: HEIGHT, gap: 10, minBand: 32 });
const FILL: Readonly<Record<Clase, string>> = { igual: "fill-success", transforma: "fill-primary", nativa: "fill-info", movil: "fill-ai-gradient-start", web: "fill-border-strong" };

const ribbonPath = (from: number, to: number, thickness: number): string => {
  const middle = WIDTH / 2;
  return `M0 ${from}C${middle} ${from} ${middle} ${to} ${WIDTH} ${to}V${to + thickness}C${middle} ${to + thickness} ${middle} ${from + thickness} 0 ${from + thickness}Z`;
};

interface ParityFigureProps {
  filter: ParityFilter | null;
  onFilter: (filter: ParityFilter | null) => void;
}

export function ParityFigure({ filter, onFilter }: ParityFigureProps) {
  const [hovered, setHovered] = React.useState<ParityFilter | null>(null);
  const lit = hovered ?? filter;
  const isLit = (clase: Clase, destination: Destination) => !lit || lit === clase || lit === `destino-${destination}`;
  const nodeProps = (id: ParityFilter) => ({
    isActive: filter === id,
    isDimmed: Boolean(lit) && lit !== id,
    onClick: () => onFilter(filter === id ? null : id),
    onHover: (isOver: boolean) => setHovered(isOver ? id : null),
  });
  return (
    <div role="group" aria-label="Cómo llega cada pieza y dónde termina" className="rounded-[2rem] border border-border/60 bg-surface p-5 sm:p-7">
      <div className="mb-4 flex justify-between text-xs font-medium text-text-muted">
        <span>Cómo llega</span>
        <span>Dónde termina</span>
      </div>
      <div className="grid grid-cols-[7.25rem_minmax(0,1fr)_5.75rem] gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_9rem] sm:gap-3" style={{ height: HEIGHT }}>
        <div className="relative">
          {FLOW.classes.map((node) => (
            <FlowLabel key={node.id} top={node.top} height={node.height} count={node.count} label={CLASE_LABEL[node.id]} align="right" {...nodeProps(node.id)} />
          ))}
        </div>
        <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="size-full">
          {FLOW.ribbons.map((ribbon) => (
            <path
              key={`${ribbon.clase}-${ribbon.destination}`}
              d={ribbonPath(ribbon.from, ribbon.to, ribbon.thickness)}
              className={cn("transition-opacity duration-normal motion-reduce:transition-none", FILL[ribbon.clase], isLit(ribbon.clase, ribbon.destination) ? (lit ? "opacity-90" : "opacity-60") : "opacity-10")}
            />
          ))}
        </svg>
        <div className="relative">
          {FLOW.destinations.map((node) => (
            <FlowLabel key={node.id} top={node.top} height={node.height} count={node.count} label={DESTINATION_LABEL[node.id]} align="left" {...nodeProps(`destino-${node.id}`)} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface FlowLabelProps {
  top: number;
  height: number;
  count: number;
  label: string;
  align: "left" | "right";
  isActive: boolean;
  isDimmed: boolean;
  onClick: () => void;
  onHover: (isOver: boolean) => void;
}

function FlowLabel({ top, height, count, label, align, isActive, isDimmed, onClick, onHover }: FlowLabelProps) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      style={{ top, height }}
      className={cn(
        "absolute inset-x-0 flex items-center gap-2 rounded-xl px-2 text-xs transition-[background-color,opacity] duration-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm motion-reduce:transition-none",
        align === "right" ? "justify-end text-right" : "text-left",
        isActive ? "bg-primary/15 font-semibold text-text-primary" : "text-text-secondary hover:bg-muted/60",
        isDimmed && "opacity-50"
      )}
    >
      <span className={cn("leading-tight", align === "left" && "order-2")}>{label}</span>
      <span className="font-heading text-base font-bold tabular-nums text-text-primary sm:text-lg">{count}</span>
    </button>
  );
}
