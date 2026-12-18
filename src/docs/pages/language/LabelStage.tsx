import * as React from "react";
import { ProgressRing } from "@/components/data-display";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

const LIMIT = 24;

/** Pares de ejemplo: lo que se escribe primero y cómo queda en una etiqueta. */
const PAIRS = [
  { long: "Enviar recordatorio por SMS al cliente", short: "Enviar recordatorio" },
  { long: "Contactados: cualquier fecha", short: "Fecha de contacto" },
  { long: "Guardar los cambios de la cita", short: "Guardar cambios" },
];

/** La etiqueta en una regla de 24 casillas: lo que se pasa queda fuera, en rojo. */
function Ruler({ text }: { text: string }) {
  const cells = Array.from({ length: Math.max(LIMIT, text.length) }, (_, index) => text[index] ?? "");
  return (
    <div className="flex flex-wrap gap-[3px]" aria-hidden>
      {cells.map((char, index) => {
        const over = index >= LIMIT;
        return (
          <span
            key={index}
            className={cn(
              "flex h-7 w-[18px] items-center justify-center rounded-md font-mono text-xs transition-colors duration-200",
              over ? "bg-destructive/15 text-destructive" : char ? "bg-primary/15 text-text-primary" : "border border-dashed border-border/70",
              index === LIMIT - 1 && "mr-2"
            )}
          >
            {char === " " ? "·" : char}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Una etiqueta se mide en un escenario real: la barra de una cita en un celular. Se escribe, la
 * regla de 24 casillas se llena y el botón muestra lo que pasa cuando no cabe.
 */
export function LabelStage() {
  const [label, setLabel] = React.useState(PAIRS[0].long);
  const length = label.length;
  const over = length > LIMIT;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="flex flex-col gap-5 rounded-3xl border border-border/60 bg-background p-5 sm:p-7">
        {/* El celular: la tarjeta de la cita y su barra de acciones, a 340 px. */}
        <div className="mx-auto w-full max-w-[340px] overflow-hidden rounded-[28px] border border-border/60 bg-surface shadow-drawer">
          <div className="space-y-1 px-5 pb-4 pt-5">
            <p className="text-xs text-text-muted">Hoy · 10:30</p>
            <p className="font-heading text-lg font-bold text-text-primary">Andrés Gómez</p>
            <p className="text-sm text-text-secondary">Corte clásico con Mateo Ruiz</p>
          </div>
          <div className="flex items-center gap-2 border-t border-border/60 bg-card px-4 py-3">
            <Button variant="outline" size="sm" tabIndex={-1} className="shrink-0">
              Cancelar
            </Button>
            <Button size="sm" tabIndex={-1} className={cn("min-w-0 flex-1", over && "ring-2 ring-destructive ring-offset-2 ring-offset-card")}>
              <span className="truncate">{label || "…"}</span>
            </Button>
          </div>
        </div>
        <Ruler text={label} />
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex items-center gap-4">
          <ProgressRing value={Math.min(length, LIMIT)} max={LIMIT} size="lg" color={over ? "destructive" : "success"}>
            <span className={cn("font-heading text-base font-bold tabular-nums", over ? "text-destructive" : "text-text-primary")}>{length}</span>
          </ProgressRing>
          <div key={String(over)} className="dos-rise min-w-0">
            <p className="font-heading text-2xl font-bold text-text-primary">{over ? "No cabe" : "Cabe"}</p>
            <p className="text-sm text-text-secondary">{over ? `Sobran ${length - LIMIT} caracteres: el botón corta la acción.` : `${LIMIT - length} de margen. Se lee entera en el celular.`}</p>
          </div>
        </div>
        <Input value={label} onChange={(event) => setLabel(event.target.value)} aria-label="Texto del botón" />
        <ul className="flex flex-col gap-1.5">
          {PAIRS.map((pair) => (
            <li key={pair.short} className="grid grid-cols-2 gap-1.5">
              {[
                { text: pair.long, good: false },
                { text: pair.short, good: true },
              ].map((item) => (
                <button
                  key={item.text}
                  type="button"
                  onClick={() => setLabel(item.text)}
                  className={cn(
                    "flex items-start gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    label === item.text ? "border-primary/60 bg-primary/10 text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
                  )}
                >
                  <ThemaIcon name={item.good ? "check" : "close"} size="xs" tone={item.good ? "positive" : "negative"} className="mt-0.5 shrink-0" />
                  {item.text}
                </button>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
