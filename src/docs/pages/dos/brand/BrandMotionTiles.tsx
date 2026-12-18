import * as React from "react";
import { cn } from "@/lib/utils";

export interface MotionTile {
  id: string;
  name: string;
  /** Para qué sirve, en una línea. */
  use: string;
  render: () => React.ReactNode;
}

/** Una rejilla de movimientos en bucle: escenario arriba, nombre y uso abajo. Tocar uno lo reinicia. */
export function MotionTiles({ items, className }: { items: readonly MotionTile[]; className?: string }) {
  const [runs, setRuns] = React.useState<Record<string, number>>({});
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setRuns((current) => ({ ...current, [item.id]: (current[item.id] ?? 0) + 1 }))}
            aria-label={`${item.name}: volver a empezar`}
            className="dos-rise flex flex-col overflow-hidden rounded-3xl border border-border/60 bg-surface text-left transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
          >
            <span className="flex h-[190px] items-center justify-center overflow-hidden px-6 text-text-primary">
              <React.Fragment key={runs[item.id] ?? 0}>{item.render()}</React.Fragment>
            </span>
            <span className="border-t border-border/60 px-5 py-4">
              <span className="block text-sm font-semibold text-text-primary">{item.name}</span>
              <span className="block text-sm text-text-secondary">{item.use}</span>
            </span>
          </button>
      ))}
    </div>
  );
}
