import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { FitToBox } from "./FitToBox";
import { RuleText } from "./RuleText";
import type { DocVisualItem } from "../registry/types";

/** El alto de la vitrina: la pieza grande se ve a su tamaño o casi. */
const STAGE_MAX = 520;

/**
 * Tipos para piezas grandes (un calendario, una gráfica, un recorte): en vez de miniaturas que no
 * se leen, una vitrina con una pestaña por tipo y la pieza entera, viva, debajo. Las flechas pasan
 * de un tipo al siguiente.
 */
export function VariantsShowcase({ items, label, stage }: { items: DocVisualItem[]; label: string; stage?: (item: DocVisualItem) => React.ReactNode }) {
  const [index, setIndex] = React.useState(0);
  const current = items[index] ?? items[0];
  if (!current) return null;
  const go = (step: number) => setIndex((value) => (value + step + items.length) % items.length);

  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-card/60">
      <div className="flex items-center gap-2 border-b border-border/60 p-2">
        <div role="tablist" aria-label={label} className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
          {items.map((item, position) => {
            const isActive = position === index;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setIndex(position)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive ? "bg-primary text-primary-foreground" : "text-text-secondary hover:bg-muted hover:text-text-primary"
                )}
              >
                <span className={cn("font-mono text-[11px]", isActive ? "text-primary-foreground/80" : "text-text-muted")}>0{position + 1}</span>
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 gap-1">
          <button type="button" aria-label="Tipo anterior" onClick={() => go(-1)} className="flex size-9 items-center justify-center rounded-xl text-text-secondary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ThemaIcon name="chevronLeft" size="sm" />
          </button>
          <button type="button" aria-label="Tipo siguiente" onClick={() => go(1)} className="flex size-9 items-center justify-center rounded-xl text-text-secondary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ThemaIcon name="chevronRight" size="sm" />
          </button>
        </div>
      </div>
      <div role="tabpanel" aria-label={current.label} className="flex min-h-[360px] items-center justify-center bg-[radial-gradient(hsl(var(--border))_1px,transparent_1px)] p-6 [background-size:18px_18px] sm:p-8">
        <div key={stage ? "app" : current.id} className="dos-rise w-full">
          <FitToBox maxHeight={STAGE_MAX}>{stage ? stage(current) : current.render()}</FitToBox>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-5 py-3.5">
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">{current.label}.</span> {current.note && <RuleText text={current.note} />}
        </p>
        {current.code && <code className="max-w-full whitespace-pre-wrap break-words rounded-lg bg-surface-subtle px-2.5 py-1 font-mono text-xs text-text-primary">{current.code}</code>}
      </div>
    </div>
  );
}
