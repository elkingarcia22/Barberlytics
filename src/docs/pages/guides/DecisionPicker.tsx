import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../components/EntryVisuals";

/**
 * «Cuál usar» del diseño nuevo: a la izquierda las situaciones, a la derecha la pieza que
 * corresponde, pintada de verdad. Reemplaza la tabla de decisión de las guías viejas.
 */
export interface DecisionItem {
  id: string;
  /** La situación, en minúscula: «nadie creó nada todavía». */
  when: string;
  /** Qué se usa. */
  use: string;
  href?: string;
  preview: React.ReactNode;
}

export function DecisionPicker({ items, label }: { items: readonly DecisionItem[]; label: string }) {
  const [selected, setSelected] = React.useState(items[0]?.id);
  const current = items.find((item) => item.id === selected) ?? items[0];
  if (!current) return null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
      <div role="radiogroup" aria-label={label} className="flex flex-col gap-1">
        <p className="px-4 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Cuando…</p>
        {items.map((item) => {
          const isSelected = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(item.id)}
              className={cn(
                "flex items-start gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected ? "border-primary/60 bg-primary/10 text-text-primary" : "border-transparent text-text-secondary hover:bg-muted"
              )}
            >
              <span className={cn("mt-1.5 size-2 shrink-0 rounded-full transition-colors", isSelected ? "bg-primary" : "bg-border")} />
              <span className={cn("min-w-0", isSelected && "font-semibold")}>{item.when}</span>
            </button>
          );
        })}
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <VisualStage className="min-h-[320px] flex-1">
          <div key={current.id} className="dos-rise flex w-full justify-center">
            {current.preview}
          </div>
        </VisualStage>
        <div key={`use-${current.id}`} className="dos-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/70 px-5 py-3.5">
          <p className="text-sm text-text-secondary">
            <span className="font-semibold text-text-primary">Usa:</span> {current.use}
          </p>
          {current.href && (
            <a href={current.href} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              Ver la ficha
              <ThemaIcon name="arrowRight" className="size-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
