import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme, type ResolvedMode } from "@/themes";
import { cn } from "@/lib/utils";
import { useCssVars } from "../../hooks/useCssVar";
import { ScopedTheme } from "../themes/ThemeScene";
import { SHADOWS } from "./radiusData";

const SHADOW_TOKENS = SHADOWS.map((item) => item.token);
/** Cuánto sube la tarjeta con cada sombra, en px: la altura se lee también en el movimiento. */
const LIFT = [0, 6, 12, 8, 8, 8];
const MODES = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
];

/**
 * Las seis sombras sobre una cita: se elige una y la tarjeta sube a su altura. Se mira en claro y
 * en oscuro, con borde o sin él, para ver qué hace cada cosa.
 */
export function ShadowStage() {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const values = useCssVars(SHADOW_TOKENS);
  const [index, setIndex] = React.useState(1);
  const [mode, setMode] = React.useState<ResolvedMode>(theme.resolvedMode);
  const [bordered, setBordered] = React.useState(true);
  const item = SHADOWS[index];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <ScopedTheme
          options={{ preset: theme.preset, mode, radius: theme.radius, density: theme.density, font: theme.font, headingFont: theme.headingFont }}
          className="relative flex h-[320px] items-center justify-center overflow-hidden rounded-3xl bg-background p-8"
        >
          {/* La sombra de la tarjeta en el suelo: se aleja y se abre cuanto más sube. */}
          <span
            aria-hidden
            className={cn("absolute bottom-[78px] h-3 w-56 rounded-full bg-foreground/10 blur-md", !reduced && "transition-[transform,opacity] duration-500 ease-out-expo")}
            style={{ transform: `scaleX(${1 + LIFT[index] / 30})`, opacity: 0.35 + LIFT[index] / 30 }}
          />
          <div
            className={cn(
              "relative w-full max-w-xs rounded-2xl border bg-surface p-5",
              bordered ? "border-border/60" : "border-transparent",
              item.cls,
              !reduced && "transition-[transform,box-shadow,border-color] duration-500 ease-out-expo"
            )}
            style={{ transform: `translateY(${-LIFT[index]}px)` }}
          >
            <div className="flex items-start justify-between gap-3">
              <span>
                <span className="block text-sm font-semibold text-text-primary">Carlos Rojas</span>
                <span className="block text-xs text-text-muted">Barba con Daniela Osorio · 11:15</span>
              </span>
              {item.cls === "shadow-ai-premium" ? <ThemaIcon name="sparkles" className="size-5 text-primary" /> : <Badge variant="warning">Pendiente</Badge>}
            </div>
            <p className="mt-4 text-lg font-semibold tabular-nums text-text-primary">$15.000</p>
          </div>
        </ScopedTheme>
        <div className="flex flex-wrap items-center gap-4">
          <SegmentedControl size="sm" ariaLabel="Modo de la muestra" options={MODES} value={mode} onChange={(value) => setMode(value as ResolvedMode)} />
          <label className="flex items-center gap-2.5">
            <Switch checked={bordered} onCheckedChange={setBordered} />
            <span className="text-sm font-medium text-text-primary">Con borde</span>
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div role="radiogroup" aria-label="Sombra" className="flex flex-col gap-1.5">
          {SHADOWS.map((entry, i) => {
            const selected = i === index;
            return (
              <button
                key={entry.cls}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setIndex(i)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "bg-primary/10" : "hover:bg-muted"
                )}
              >
                <span className={cn("size-9 shrink-0 rounded-xl border border-border/60 bg-surface", entry.cls)} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-text-primary">{entry.name}</span>
                  <code className="block font-mono text-[11px] text-primary">{entry.cls}</code>
                </span>
              </button>
            );
          })}
        </div>
        <div key={item.cls} className="dos-rise px-1 pt-3">
          <p className="text-sm leading-relaxed text-text-secondary">{item.use}</p>
          <code className="mt-2 block break-all font-mono text-[11px] leading-relaxed text-text-muted">{values[item.token] || "—"}</code>
        </div>
      </div>
    </div>
  );
}
