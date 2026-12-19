import * as React from "react";
import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ProgressRing } from "@/components/data-display/ProgressRing";
import { cn } from "@/lib/utils";
import { RuleText } from "../../components/RuleText";
import { GlowCard } from "./DosBits";
import { SCALE_MAX, TONE_CLASSES, levelOf, useCountUp, type Measure } from "./contrastMeasure";

/**
 * Lo común de las secciones de accesibilidad de las fichas «dos» (Botón, Color): medir el contraste
 * en vivo sobre el elemento de verdad, el número que sube, la escala con sus umbrales y la lista de
 * antes de entregar.
 */

export function LevelChip({ ratio, className }: { ratio: number; className?: string }) {
  const level = levelOf(ratio);
  return <span className={cn("shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold", TONE_CLASSES[level.tone].chip, className)}>{level.label}</span>;
}

/** El número grande que sube hasta la medida, con su «: 1». */
export function RatioNumber({ ratio, className }: { ratio: number; className?: string }) {
  const value = useCountUp(ratio);
  return (
    <div className={cn("flex items-end gap-3", className)}>
      <span className="font-heading text-7xl font-bold leading-none tabular-nums tracking-tight text-text-primary">{value.toFixed(1)}</span>
      <span className="pb-1.5 text-sm text-text-muted">: 1</span>
    </div>
  );
}

/** La escala con sus dos umbrales a la vista: AA en 4,5 y AAA en 7. */
export function ContrastScale({ ratio }: { ratio: number }) {
  const level = levelOf(ratio);
  return (
    <div className="relative pt-5">
      <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
        <div
          className={cn("h-full rounded-full transition-[width] duration-700 ease-out-expo motion-reduce:transition-none", TONE_CLASSES[level.tone].bar)}
          style={{ width: `${Math.min(100, (ratio / SCALE_MAX) * 100)}%` }}
        />
      </div>
      {[
        { at: 4.5, label: "AA" },
        { at: 7, label: "AAA" },
      ].map((mark) => (
        <span key={mark.label} aria-hidden className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${(mark.at / SCALE_MAX) * 100}%` }}>
          <span className="text-[10px] font-semibold text-text-muted">{mark.label}</span>
          <span className="mt-0.5 h-4 w-px bg-text-muted/60" />
        </span>
      ))}
    </div>
  );
}

/** Las dos muestras que se midieron, con su hex. */
export function MeasuredPair({ measure }: { measure?: Measure }) {
  if (!measure) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-muted">
      <span className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-full border border-border" style={{ backgroundColor: measure.text }} />
        Texto <span className="font-mono text-text-secondary">{measure.text}</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-3.5 rounded-full border border-border" style={{ backgroundColor: measure.bg }} />
        Fondo <span className="font-mono text-text-secondary">{measure.bg}</span>
      </span>
    </div>
  );
}

/* ── Antes de entregar ─────────────────────────────────────────────────────────────────── */

export interface A11yCheck {
  id: string;
  title: string;
  detail: string;
  code: string;
}

export function A11yChecklist({ checks, readyNote }: { checks: readonly A11yCheck[]; readyNote: string }) {
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set());
  const total = checks.length;
  const count = done.size;
  const ready = count === total;

  const toggle = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
      <GlowCard className={cn("flex flex-wrap items-center gap-4 p-5 transition-colors", ready && "border-success/40")}>
        <ProgressRing value={count} max={total} size="lg" color={ready ? "success" : "primary"} aria-label={`${count} de ${total} revisados`}>
          {ready ? <ThemaIcon name="check" className="size-5 text-success" /> : <span className="text-sm font-bold tabular-nums text-text-primary">{count}</span>}
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-text-primary">{ready ? "Listo para entregar" : `Te faltan ${total - count} de ${total}`}</p>
          <p className="text-sm text-text-muted">{ready ? readyNote : "Repasa cada punto en la pantalla que vas a entregar y márcalo."}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setDone(ready ? new Set() : new Set(checks.map((check) => check.id)))}>
          {ready ? "Empezar de nuevo" : "Marcar todo"}
        </Button>
      </GlowCard>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {checks.map((check, index) => {
          const checked = done.has(check.id);
          const inputId = `a11y-check-${check.id}`;
          return (
            <li key={check.id} className="dos-rise" style={{ "--i": index } as React.CSSProperties}>
              <label
                htmlFor={inputId}
                className={cn(
                  "flex h-full cursor-pointer flex-col gap-3 rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
                  checked ? "border-success/40 bg-success/5" : "border-border/60 bg-card/70 hover:border-border"
                )}
              >
                <span className="flex items-start gap-3">
                  <Checkbox id={inputId} checked={checked} onCheckedChange={() => toggle(check.id)} className="mt-0.5" />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className={cn("text-sm font-semibold transition-colors", checked ? "text-success" : "text-text-primary")}><RuleText text={check.title} /></span>
                    <span className="text-sm text-text-secondary"><RuleText text={check.detail} /></span>
                  </span>
                </span>
                <code className="mt-auto self-start rounded-lg bg-muted px-2 py-1 font-mono text-[11px] text-text-secondary">{check.code}</code>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
