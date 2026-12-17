import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";
import { GlowCard } from "../pages/dos/DosBits";
import { ContrastScale, MeasuredPair, RatioNumber } from "../pages/dos/contrastKit";
import { TONE_CLASSES, levelOf, measure, useCountUp, useRemeasure, type Measure } from "../pages/dos/contrastMeasure";
import type { DocVisual, DocVisualItem } from "../registry/types";

/**
 * El contraste de cada tipo de un componente, medido en vivo sobre la pieza de verdad: a la
 * izquierda la cifra grande del tipo elegido (la de su texto más flojo), su escala y el par de
 * colores; a la derecha la lista de tipos con su muestra y su nota. Es el bloque de Botón, para
 * cualquier ficha.
 */

const AA = 4.5;

/** Los elementos con texto propio (no el de sus hijos) que se ven en pantalla. */
function textNodes(root: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  root.querySelectorAll<HTMLElement>("*").forEach((node) => {
    if (node.closest("svg")) return;
    const own = [...node.childNodes].some((child) => child.nodeType === Node.TEXT_NODE && child.textContent?.trim());
    if (own && node.getClientRects().length > 0) found.push(node);
  });
  return found;
}

/** El texto más flojo de la muestra: si ese pasa, pasa todo el tipo. */
function weakest(root: HTMLElement): Measure | undefined {
  let worst: Measure | undefined;
  for (const node of textNodes(root)) {
    const result = measure(node);
    if (!worst || result.ratio < worst.ratio) worst = result;
  }
  return worst;
}

export function ContrastByType({ items }: { items: readonly DocVisualItem[] }) {
  const samples = React.useRef<Record<string, HTMLSpanElement | null>>({});
  const [measures, setMeasures] = React.useState<Record<string, Measure | undefined>>({});
  const [selected, setSelected] = React.useState(items[0]?.id ?? "");

  useRemeasure(() => {
    const next: Record<string, Measure | undefined> = {};
    for (const item of items) {
      const node = samples.current[item.id];
      if (node) next[item.id] = weakest(node);
    }
    setMeasures(next);
  }, items.map((item) => item.id).join("|"));

  const current = items.find((item) => item.id === selected) ?? items[0];
  if (!current) return null;
  const result = measures[current.id];
  const level = levelOf(result?.ratio ?? 0);
  const passing = items.filter((item) => (measures[item.id]?.ratio ?? 0) >= AA).length;

  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5 border-b border-border/60 p-6 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-text-primary">{current.label}</p>
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", TONE_CLASSES[level.tone].chip)}>{level.label}</span>
        </div>
        <RatioNumber ratio={result?.ratio ?? 0} />
        <ContrastScale ratio={result?.ratio ?? 0} />
        <MeasuredPair measure={result} />
        <p className="mt-auto text-xs text-text-muted">Medido en vivo sobre la pieza de verdad, con su texto más flojo, el tema y el vidrio de esta página. Cambia el tema y vuelve a medir.</p>
      </div>

      <div className="flex flex-col gap-1 p-3">
        <p className="px-3 pb-2 pt-3 text-xs font-medium text-text-muted">
          {passing} de {items.length} {items.length === 1 ? "tipo pasa" : "tipos pasan"} AA
        </p>
        {items.map((item) => {
          const value = measures[item.id]?.ratio ?? 0;
          const itemLevel = levelOf(value);
          const active = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(item.id)}
              onPointerEnter={(event) => event.pointerType === "mouse" && setSelected(item.id)}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "bg-card shadow-card" : "hover:bg-muted"
              )}
            >
              {/* La muestra es la pieza real que se mide; no se enfoca ni se pulsa. Se encoge para caber. */}
              <span inert className="flex h-10 w-32 shrink-0 items-center justify-center overflow-hidden">
                <span
                  ref={(node) => {
                    samples.current[item.id] = node;
                  }}
                  className="flex origin-center scale-[0.8] justify-center"
                >
                  {item.render()}
                </span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-text-primary">{item.label}</span>
                <span className="text-xs tabular-nums text-text-muted">{value ? `${value.toFixed(1)} : 1` : "Midiendo…"}</span>
              </span>
              <span className={cn("shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold", TONE_CLASSES[itemLevel.tone].chip)}>{itemLevel.label}</span>
            </button>
          );
        })}
      </div>
    </GlowCard>
  );
}

/* ── Foco ──────────────────────────────────────────────────────────────────────────────── */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const UI_MIN = 3;
const DEFAULT_KEYS: NonNullable<DocVisual["keyboard"]> = [
  { key: "Tab", does: "lleva el foco a la parte siguiente" },
  { key: "Enter", does: "activa la que tiene el foco" },
  { key: "Espacio", does: "también activa" },
];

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
    const box = stage.current?.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    setIndex(all.indexOf(node));
    setFocused(nameOf(node));
    if (box) setRing({ x: rect.left - box.left, y: rect.top - box.top, w: rect.width, h: rect.height });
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
            {item.does}
          </li>
        ))}
      </ul>
    </GlowCard>
  );
}
