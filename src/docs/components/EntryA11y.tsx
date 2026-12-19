import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";
import { GlowCard } from "../pages/dos/DosBits";
import { measure, useCountUp, useRemeasure } from "../pages/dos/contrastMeasure";
import type { DocVisual } from "../registry/types";
import { RuleText } from "./RuleText";

/* ── Foco ──────────────────────────────────────────────────────────────────────────────── */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const UI_MIN = 3;
const DEFAULT_KEYS: NonNullable<DocVisual["keyboard"]> = [
  { key: "Tab", does: "lleva el foco a la parte siguiente" },
  { key: "Enter", does: "activa la que tiene el foco" },
  { key: "Espacio", does: "también activa" },
];

/** Aire entre la parte enfocada y su anillo, y lo que tarda en asentarse un panel que se abre. */
const RING_AIR = 2;
const SETTLE_MS = 320;

function nameOf(node: Element): string {
  const label = node.getAttribute("aria-label") ?? (node as HTMLElement).innerText?.trim() ?? "";
  return label.split("\n")[0]?.slice(0, 40) || node.tagName.toLowerCase();
}

/**
 * El recorrido del foco de la página de Color, para cualquier pieza: la tecla grande (o Tab de
 * verdad dentro del escenario) mueve el foco a la parte siguiente; los puntos cuentan las paradas
 * y la cifra dice cuánto contrasta el anillo con el fondo, que pide 3 : 1. Debajo, las teclas.
 */
export function FocusWalk({ render, keys = DEFAULT_KEYS }: { render: () => React.ReactNode; keys?: DocVisual["keyboard"] }) {
  const stage = React.useRef<HTMLDivElement>(null);
  const probe = React.useRef<HTMLSpanElement>(null);
  const [stops, setStops] = React.useState(0);
  const [index, setIndex] = React.useState(-1);
  const [focused, setFocused] = React.useState<string | null>(null);
  const [presses, setPresses] = React.useState(0);
  const [ringRatio, setRingRatio] = React.useState(0);
  const [ring, setRing] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const shown = useCountUp(ringRatio);
  const list = keys ?? DEFAULT_KEYS;

  /** Pone el anillo propio sobre la parte enfocada: se ve aunque la página no tenga el foco del sistema. */
  const land = (node: HTMLElement) => {
    const all = targets();
    setIndex(all.indexOf(node));
    setFocused(nameOf(node));
    const place = () => {
      const box = stage.current?.getBoundingClientRect();
      const rect = node.getBoundingClientRect();
      if (box) setRing({ x: rect.left - box.left - RING_AIR, y: rect.top - box.top - RING_AIR, w: rect.width + RING_AIR * 2, h: rect.height + RING_AIR * 2 });
    };
    place();
    // Un panel que se abre (Accordion, Collapsible) aún crece: se vuelve a medir cuando termina.
    window.setTimeout(place, SETTLE_MS);
  };

  const targets = () => [...(stage.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((node) => node.getClientRects().length > 0);

  useRemeasure(() => {
    setStops(targets().length);
    if (probe.current) setRingRatio(measure(probe.current).ratio);
  });

  const advance = () => {
    const all = targets();
    if (!all.length) return;
    const next = (index + 1) % all.length;
    setPresses((value) => value + 1);
    const node = all[next];
    if (!node) return;
    node.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
    land(node);
  };

  return (
    <GlowCard className="flex flex-col">
      <div
        ref={stage}
        className="relative flex min-h-[200px] items-center justify-center bg-surface-subtle/40 px-4 py-10 sm:px-10"
        onFocus={(event) => land(event.target as HTMLElement)}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          setFocused(null);
          setRing(null);
        }}
      >
        <span ref={probe} aria-hidden className="pointer-events-none absolute size-px overflow-hidden text-ring opacity-0">
          .
        </span>
        {/* El anillo viaja de una parte a otra: se mueve con transform, el tamaño lo toma de la parte. */}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-0 top-0 z-raised rounded-[10px] ring-2 ring-ring ring-offset-2 ring-offset-surface transition-[transform,opacity] duration-300 ease-out-expo motion-reduce:transition-none",
            ring ? "opacity-100" : "opacity-0"
          )}
          style={ring ? { width: ring.w, height: ring.h, transform: `translate(${ring.x}px, ${ring.y}px)` } : undefined}
        />
        <div className="flex w-full max-w-3xl justify-center rounded-2xl border border-border bg-surface p-5 shadow-premium">{render()}</div>
        <p aria-live="polite" className="absolute bottom-3 left-5 font-mono text-[11px] text-primary">
          {focused ? `Foco en «${focused}»` : "Pulsa la tecla o Tab dentro"}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 border-t border-border/50 p-6 sm:p-8">
        <button
          type="button"
          onClick={advance}
          // Que la tecla no se lleve el foco: así el anillo se queda en la pieza.
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "group inline-flex h-16 min-w-[7.5rem] items-center justify-center gap-2 rounded-2xl border border-border bg-surface font-mono text-lg font-bold text-text-primary shadow-[0_5px_0_hsl(var(--border))] transition-transform active:translate-y-1 active:shadow-[0_1px_0_hsl(var(--border))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            index < 0 && "animate-pulse motion-reduce:animate-none"
          )}
        >
          <span key={presses} className={cn(presses > 0 && "dos-keypress", "inline-flex items-center gap-2")}>
            Tab
            <ThemaIcon name="arrowRight" className="size-5" />
          </span>
        </button>

        <div className="flex items-center gap-1.5" aria-label={index < 0 ? "Sin foco" : `${index + 1} de ${stops}`}>
          {Array.from({ length: stops }, (_, position) => (
            <span key={position} className={cn("size-2 rounded-full transition-[transform,background-color] duration-300", position === index ? "scale-150 bg-ring" : position < index ? "bg-primary/50" : "bg-border")} />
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

      <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-border/50 px-6 py-4">
        {list.map((item) => (
          <li key={item.key} className="flex items-center gap-2 text-sm text-text-secondary">
            <Kbd>{item.key}</Kbd>
            <span><RuleText text={item.does} /></span>
          </li>
        ))}
      </ul>
    </GlowCard>
  );
}
