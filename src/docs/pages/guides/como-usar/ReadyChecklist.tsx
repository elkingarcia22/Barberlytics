import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { ProgressRing } from "@/components/data-display";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { RULES } from "./rules";

/**
 * Antes de entregar: las seis reglas vueltas pregunta. Se marcan una a una y el anillo se llena;
 * con las seis, la pantalla está lista para subir a main.
 */
export function ReadyChecklist() {
  const [done, setDone] = React.useState<ReadonlySet<string>>(new Set());
  const count = done.size;
  const ready = count === RULES.length;

  const toggle = (id: string) =>
    setDone((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="grid items-center gap-6 rounded-[2rem] border border-border/60 bg-surface p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_240px]">
      <ul className="grid gap-2">
        {RULES.map((rule, i) => {
          const checked = done.has(rule.id);
          return (
            <li key={rule.id}>
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors",
                  checked ? "border-primary/50 bg-primary/10" : "border-border/60 hover:bg-muted"
                )}
              >
                <Checkbox checked={checked} onCheckedChange={() => toggle(rule.id)} />
                <span className="font-mono text-xs text-text-muted">0{i + 1}</span>
                <span className={cn("text-sm", checked ? "text-text-primary" : "text-text-secondary")}>{rule.check}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col items-center gap-4 text-center">
        <ProgressRing value={count} max={RULES.length} size="lg" color={ready ? "success" : "primary"} aria-label={`${count} de ${RULES.length} reglas revisadas`}>
          <span className="font-heading text-2xl font-bold text-text-primary">
            {count}/{RULES.length}
          </span>
        </ProgressRing>
        {ready ? (
          <p key="ready" className="dos-rise flex items-center gap-2 text-sm font-semibold text-text-primary">
            <ThemaIcon name="success" size="sm" tone="positive" /> Lista para subir a main
          </p>
        ) : (
          <p key="wait" className="text-sm text-text-secondary">Marca cada regla que tu pantalla ya cumple.</p>
        )}
      </div>
    </div>
  );
}
