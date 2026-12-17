import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { GlowCard } from "../pages/dos/DosBits";
import { DosCompare, type DosCase } from "../pages/dos/DosCompare";
import type { DocRuleCase, DocVisualItem } from "../registry/types";

/**
 * Los bloques visuales de la ficha de Botón hechos genéricos: cualquier entrada del registro que
 * traiga `visual` los pinta con sus propios ejemplos. Variantes que se tocan, tamaños con su altura
 * medida, estados que se recorren solos, el componente en su tarea real y el comparador de haz y evita.
 */

const STATE_MS = 1500;

/** El lienzo punteado donde vive cada demo. */
export function VisualStage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex min-w-0 items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-muted/70 bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-8 [background-size:18px_18px] max-sm:p-5",
        className
      )}
    >
      {children}
    </div>
  );
}

/* ── Variantes ─────────────────────────────────────────────────────────────────────────── */

export function VariantsGallery({ items, label, wide = false }: { items: DocVisualItem[]; label: string; wide?: boolean }) {
  const [selected, setSelected] = React.useState(items[0]?.id);
  const current = items.find((item) => item.id === selected) ?? items[0];
  if (!current) return null;
  // Con cinco o menos caben en una fila; con más, la rejilla se reparte en tres.
  const many = items.length > 5 || wide;
  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label={label} className={cn("grid grid-cols-2 gap-3", wide ? "grid-cols-1 sm:grid-cols-2" : many ? "md:grid-cols-3 xl:grid-cols-4" : "md:grid-cols-[1.6fr_repeat(var(--rest),minmax(0,1fr))]")} style={{ "--rest": Math.max(items.length - 1, 1) } as React.CSSProperties}>
        {items.map((item, index) => {
          const isSelected = item.id === current.id;
          const isLead = index === 0 && !many;
          return (
            <div
              key={item.id}
              className={cn(
                "dos-rise group/type relative flex flex-col overflow-hidden rounded-3xl border text-left transition-all duration-300 focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none",
                isLead && "col-span-2 md:col-span-1",
                isSelected ? "border-primary/70 bg-surface shadow-glow-brand" : "border-border/60 bg-card/60 hover:-translate-y-1 hover:border-border-strong motion-reduce:hover:translate-y-0"
              )}
              style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
            >
              {/* La muestra va fuera del botón: hay piezas (calendario, paginación) que traen sus propios botones. */}
              <div inert className={cn("flex items-center justify-center overflow-hidden bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] [background-size:14px_14px]", wide ? "min-h-[170px] p-5" : "h-[150px] p-4")}>
                <span className={cn("flex max-w-full justify-center transition-transform duration-300 group-hover/type:scale-105 motion-reduce:transition-none", wide && "w-full")}>
                  {item.render()}
                </span>
              </div>
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelected(item.id)}
                className="flex items-center justify-between gap-2 border-t border-border/60 px-4 py-3 text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
              >
                <span className="truncate text-sm font-semibold text-text-primary">{item.label}</span>
                <span className={cn("size-2 shrink-0 rounded-full transition-colors", isSelected ? "bg-primary" : "bg-border")} />
              </button>
            </div>
          );
        })}
      </div>
      <div key={current.id} className="dos-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/70 px-5 py-3.5">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">{current.label}.</span> {current.note}
        </p>
        {current.code && <code className="max-w-full overflow-x-auto rounded-lg bg-surface-subtle px-2.5 py-1 font-mono text-xs text-text-primary">{current.code}</code>}
      </div>
    </div>
  );
}

/* ── Tamaños ───────────────────────────────────────────────────────────────────────────── */

function SizeColumn({ item, active, onHover }: { item: DocVisualItem; active: boolean; onHover: (id: string | null) => void }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState(0);
  React.useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setHeight(Math.round(node.getBoundingClientRect().height)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="flex flex-col items-center gap-3" onPointerEnter={() => onHover(item.id)} onPointerLeave={() => onHover(null)}>
      <div className="relative flex items-end">
        {/* La regla sube hasta la altura real, medida del componente pintado. */}
        <span className={cn("absolute -left-4 bottom-0 w-px origin-bottom bg-primary transition-transform duration-500 ease-out-expo motion-reduce:transition-none", active ? "scale-y-100" : "scale-y-0")} style={{ height }} />
        <span className={cn("absolute -left-11 w-6 text-right font-mono text-[10px] text-primary transition-opacity", active ? "opacity-100" : "opacity-0")} style={{ bottom: Math.max(height - 6, 0) }}>
          {height}
        </span>
        <div ref={box} className="flex">
          {item.render()}
        </div>
      </div>
      <div className="text-center">
        <p className="font-mono text-xs font-semibold text-text-primary">{item.label}</p>
        {item.note && <p className="max-w-[9rem] text-[11px] text-text-muted">{item.note}</p>}
      </div>
    </div>
  );
}

export function SizesRuler({ items }: { items: DocVisualItem[] }) {
  const [hover, setHover] = React.useState<string | null>(null);
  return (
    <VisualStage className="min-h-[240px] items-end">
      <div className="flex w-full flex-wrap items-end justify-around gap-x-8 gap-y-6">
        {items.map((item) => (
          <SizeColumn key={item.id} item={item} active={hover === item.id} onHover={setHover} />
        ))}
      </div>
      <span className="absolute left-5 top-4 font-mono text-[11px] text-text-muted">Pasa por encima para medir</span>
    </VisualStage>
  );
}

/* ── Estados ───────────────────────────────────────────────────────────────────────────── */

export function StatesCycler({ items }: { items: DocVisualItem[] }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [auto, setAuto] = React.useState(!reduced);
  React.useEffect(() => {
    if (!auto || reduced) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % items.length), STATE_MS);
    return () => window.clearInterval(timer);
  }, [auto, reduced, items.length]);
  const current = items[index] ?? items[0];
  if (!current) return null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <VisualStage className="min-h-[240px]">
        <div key={current.id} inert className="dos-rise flex w-full max-w-sm justify-center">
          {current.render()}
        </div>
        <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{auto && !reduced ? "Recorriendo los estados…" : current.note ?? "Elige un estado"}</span>
      </VisualStage>
      <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Estado">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={i === index}
            onClick={() => {
              setAuto(false);
              setIndex(i);
            }}
            className={cn(
              "flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              i === index ? "border-primary/60 bg-primary/10 font-semibold text-text-primary" : "border-transparent text-text-secondary hover:bg-muted"
            )}
          >
            {item.label}
            {i === index && <ThemaIcon name="check" className="size-4 text-primary" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── En acción ─────────────────────────────────────────────────────────────────────────── */

export function InActionStage({ render, hint }: { render: () => React.ReactNode; hint?: string }) {
  return (
    <VisualStage className="min-h-[320px]">
      <div className="flex w-full justify-center pb-6">{render()}</div>
      {hint && <span className="absolute bottom-4 left-5 font-mono text-[11px] text-text-muted">{hint}</span>}
    </VisualStage>
  );
}

/* ── Haz y evita ───────────────────────────────────────────────────────────────────────── */

export function RulesCompare({ rules }: { rules: DocRuleCase[] }) {
  const cases: DosCase[] = rules.map((rule) => ({
    title: rule.title,
    good: { note: rule.good.note, node: rule.good.render() },
    bad: { note: rule.bad.note, node: rule.bad.render() },
  }));
  return <DosCompare cases={cases} />;
}

/** Una tarjeta pequeña de la barbería para dar contexto a una demo. */
export function SceneCard({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <GlowCard className={cn("w-full max-w-sm bg-surface p-5", className)}>
      {title && <p className="mb-3 text-sm font-semibold text-text-primary">{title}</p>}
      {children}
    </GlowCard>
  );
}
