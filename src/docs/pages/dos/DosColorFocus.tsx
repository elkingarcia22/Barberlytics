import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "./DosBits";
import { measure, useCountUp, useRemeasure } from "./contrastMeasure";

/**
 * Foco: la barra de arriba del calendario, para recorrerla como quien usa teclado. La tecla grande
 * (o Tab de verdad dentro de la barra) mueve el anillo a la pieza siguiente; abajo se ve cuánto
 * contrasta el anillo con el fondo, que pide 3 : 1.
 */

interface Stop {
  id: string;
  label: string;
  icon?: IconName;
  kind: "icon" | "ghost" | "segment" | "search" | "primary";
}

const STOPS: readonly Stop[] = [
  { id: "prev", label: "Día anterior", icon: "chevronLeft", kind: "icon" },
  { id: "today", label: "Hoy", kind: "ghost" },
  { id: "next", label: "Día siguiente", icon: "chevronRight", kind: "icon" },
  { id: "day", label: "Día", kind: "segment" },
  { id: "week", label: "Semana", kind: "segment" },
  { id: "month", label: "Mes", kind: "segment" },
  { id: "search", label: "Buscar", icon: "search", kind: "search" },
  { id: "new", label: "Nueva cita", icon: "plus", kind: "primary" },
];

const UI_MIN = 3;

const KIND_CLASSES: Record<Stop["kind"], string> = {
  icon: "size-9 justify-center rounded-xl border border-border bg-surface text-text-secondary",
  ghost: "h-9 rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-text-primary",
  segment: "h-8 rounded-lg px-3 text-sm font-medium text-text-secondary",
  search: "h-9 min-w-[8.5rem] flex-1 rounded-xl border border-border bg-background/60 px-3 text-sm text-text-muted",
  primary: "h-9 rounded-xl bg-primary px-3.5 text-sm font-semibold text-primary-foreground",
};

function StopButton({ stop, focused, onFocus, register }: { stop: Stop; focused: boolean; onFocus: () => void; register: (node: HTMLButtonElement | null) => void }) {
  const iconOnly = stop.kind === "icon";
  return (
    <button
      ref={register}
      type="button"
      aria-label={iconOnly ? stop.label : undefined}
      onFocus={onFocus}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 outline-none transition-[transform,box-shadow] duration-300 ease-out-expo",
        KIND_CLASSES[stop.kind],
        stop.id === "day" && "bg-surface text-text-primary shadow-card",
        focused && "z-10 scale-105 ring-2 ring-ring ring-offset-2 ring-offset-surface"
      )}
    >
      {stop.icon && <ThemaIcon name={stop.icon} className="size-4" />}
      {!iconOnly && stop.label}
    </button>
  );
}

export function FocusTour() {
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([]);
  const probe = React.useRef<HTMLSpanElement>(null);
  const [index, setIndex] = React.useState(-1);
  const [presses, setPresses] = React.useState(0);
  const [ringRatio, setRingRatio] = React.useState(0);
  const shown = useCountUp(ringRatio);

  useRemeasure(() => {
    if (probe.current) setRingRatio(measure(probe.current).ratio);
  });

  const advance = () => {
    const next = (index + 1) % STOPS.length;
    setPresses((value) => value + 1);
    buttons.current[next]?.focus({ preventScroll: true });
    setIndex(next);
  };

  const segmentStart = STOPS.findIndex((stop) => stop.kind === "segment");
  const segments = STOPS.filter((stop) => stop.kind === "segment");
  const render = (stop: Stop) => {
    const position = STOPS.indexOf(stop);
    return (
      <StopButton
        key={stop.id}
        stop={stop}
        focused={position === index}
        onFocus={() => setIndex(position)}
        register={(node) => {
          buttons.current[position] = node;
        }}
      />
    );
  };

  return (
    <GlowCard className="flex flex-col">
      {/* La barra del calendario. */}
      <div className="relative flex min-h-[200px] items-center justify-center bg-surface-subtle/40 px-4 py-10 sm:px-10">
        <span ref={probe} aria-hidden className="pointer-events-none absolute size-px overflow-hidden text-ring opacity-0">
          .
        </span>
        <div className="flex w-full max-w-3xl flex-wrap items-center gap-2.5 rounded-2xl border border-border bg-surface p-3 shadow-premium">
          {STOPS.slice(0, segmentStart).map(render)}
          <div className="flex shrink-0 items-center gap-0.5 rounded-xl bg-muted p-0.5">{segments.map(render)}</div>
          {STOPS.slice(segmentStart + segments.length).map(render)}
        </div>
      </div>

      {/* La tecla, el recorrido y la medida del anillo. */}
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 border-t border-border/50 p-6 sm:p-8">
        <button
          type="button"
          onClick={advance}
          // Que la tecla no se lleve el foco: así el anillo se queda en la pieza de la barra.
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "group inline-flex h-16 min-w-[7.5rem] items-center justify-center gap-2 rounded-2xl border border-border bg-surface font-mono text-lg font-bold text-text-primary shadow-[0_5px_0_hsl(var(--border))] transition-transform active:translate-y-1 active:shadow-[0_1px_0_hsl(var(--border))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            index < 0 && "animate-pulse"
          )}
        >
          <span key={presses} className={cn(presses > 0 && "dos-keypress", "inline-flex items-center gap-2")}>
            Tab
            <ThemaIcon name="arrowRight" className="size-5" />
          </span>
        </button>

        <div className="flex items-center gap-1.5" aria-label={index < 0 ? "Sin foco" : `${index + 1} de ${STOPS.length}`}>
          {STOPS.map((stop, position) => (
            <span
              key={stop.id}
              className={cn("size-2 rounded-full transition-[transform,background-color] duration-300", position === index ? "scale-150 bg-ring" : position < index ? "bg-primary/50" : "bg-border")}
            />
          ))}
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-heading text-5xl font-bold leading-none tabular-nums text-text-primary">{shown.toFixed(1)}</span>
          <span className="text-sm text-text-muted">: 1</span>
          <span className={cn("ml-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold", ringRatio >= UI_MIN ? "bg-success/15 text-success-text" : "bg-warning/15 text-warning-text")}>
            <ThemaIcon name={ringRatio >= UI_MIN ? "check" : "warning"} className="size-3" />
            pide 3 : 1
          </span>
        </div>
      </div>
    </GlowCard>
  );
}
