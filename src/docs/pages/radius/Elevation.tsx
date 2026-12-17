import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Badge } from "@/components/ui/badge";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { useCssVars } from "../../hooks/useCssVar";
import { BORDERS, SHADOWS } from "./radiusData";

const SHADOW_TOKENS = SHADOWS.map((item) => item.token);

/* ── Elevaciones ───────────────────────────────────────────────────────────────────────── */

/**
 * Una tarjeta de cita sobre el lienzo de la página. Cada sombra la levanta a su altura (con
 * transform) y se lee el valor real del token.
 */
export function ElevationStage() {
  const [index, setIndex] = React.useState(0);
  const values = useCssVars(SHADOW_TOKENS);
  const reduced = useReducedMotion();
  const item = SHADOWS[index];
  const lift = [0, 4, 8, 6, 6][index] ?? 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      {/* El lienzo es el fondo de la página, sin borde: la sombra se mide contra él. */}
      <div className="flex min-h-[280px] items-center justify-center rounded-3xl bg-background p-8">
        <div
          className={cn(
            "w-full max-w-xs rounded-2xl border border-border/40 bg-surface p-5",
            item.cls,
            !reduced && "transition-[transform,box-shadow] duration-500 ease-out-expo"
          )}
          style={{ transform: `translateY(${-lift}px)` }}
        >
          <div className="flex items-start justify-between gap-3">
            <span>
              <span className="block text-sm font-semibold text-text-primary">Carlos Rojas</span>
              <span className="block text-xs text-text-muted">Barba con Daniela Osorio · 11:15</span>
            </span>
            {item.cls === "shadow-ai-premium" ? (
              <ThemaIcon name="sparkles" className="size-5 text-primary" />
            ) : (
              <Badge variant="warning">Pendiente</Badge>
            )}
          </div>
          <p className="mt-4 text-lg font-semibold tabular-nums text-text-primary">$15.000</p>
        </div>
      </div>

      <div className="space-y-1.5">
        {SHADOWS.map((entry, i) => (
          <button
            key={entry.cls}
            type="button"
            onClick={() => setIndex(i)}
            onPointerEnter={() => setIndex(i)}
            aria-pressed={i === index}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              i === index ? "border-primary/60 bg-primary/10" : "border-transparent hover:bg-muted"
            )}
          >
            <span className="text-sm font-semibold text-text-primary">{entry.name}</span>
            <code className="font-mono text-[11px] text-primary">{entry.cls}</code>
          </button>
        ))}
        <div className="px-1 pt-3">
          <p className="text-sm leading-relaxed text-text-secondary">{item.use}</p>
          <code className="mt-2 block break-all font-mono text-[11px] leading-relaxed text-text-muted">
            {item.token}: {values[item.token] || "—"}
          </code>
        </div>
      </div>
    </div>
  );
}

/* ── Bordes ────────────────────────────────────────────────────────────────────────────── */

/** Tres bordes, sin sombra: delimitar con un borde sutil antes que con elevación. */
export function BorderTrio() {
  const [hover, setHover] = React.useState<number | null>(null);
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {BORDERS.map((item, i) => (
        <li
          key={item.cls}
          onPointerEnter={() => setHover(i)}
          onPointerLeave={() => setHover(null)}
          className={cn("rounded-2xl border bg-card p-5 transition-opacity", item.cls, hover !== null && hover !== i && "opacity-50")}
        >
          <p className="text-sm font-semibold text-text-primary">{item.name}</p>
          <code className="mt-0.5 block font-mono text-[11px] text-primary">{item.cls}</code>
          <p className="mt-2 text-sm leading-snug text-text-secondary">{item.use}</p>
        </li>
      ))}
    </ul>
  );
}
