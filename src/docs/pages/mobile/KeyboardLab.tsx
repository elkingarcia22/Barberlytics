import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { KEY_ROWS, KEYBOARD_FIELDS } from "./usabilityData";

/** El teclado que abre cada dato: el teléfono trae uno para cada cosa y Vaho pide el que toca. */
const OPTIONS = KEYBOARD_FIELDS.map((field) => ({ value: field.id, label: field.label }));
const WIDE = new Set(["espacio", "Siguiente"]);

export function KeyboardLab() {
  const [id, setId] = React.useState("celular");
  const field = KEYBOARD_FIELDS.find((option) => option.id === id) ?? KEYBOARD_FIELDS[0];
  const isPad = field.keyboard === "numeric" || field.keyboard === "tel";
  return (
    <GlowCard>
      <div className="overflow-x-auto p-5">
        <SegmentedControl ariaLabel="Qué se escribe" size="sm" options={OPTIONS} value={field.id} onChange={setId} className="w-max" />
      </div>
      <div className="grid border-t border-border/50 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div aria-hidden className="flex justify-center bg-surface-subtle p-5">
          <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-background">
            <div className="px-4 pb-6 pt-5">
              <p className="text-sm font-medium text-text-primary">{field.label}</p>
              <p className="mt-1.5 flex h-12 items-center rounded-xl border border-primary px-3 text-[17px] tabular-nums text-text-primary ring-2 ring-primary/20">{field.sample}</p>
            </div>
            <div className="bg-foreground/5 p-1.5">
              <p className="flex h-9 items-center justify-center text-sm text-text-primary">
                {field.suggestion && <span className="rounded-lg bg-foreground/10 px-4 py-1 font-semibold tabular-nums">{field.suggestion}</span>}
              </p>
              <div className="flex h-52 flex-col gap-1.5">
                {KEY_ROWS[field.keyboard].map((row, index) => (
                  <div key={index} className={cn("flex flex-1 justify-center gap-1", !isPad && index === 1 && "px-1")}>
                    {row.map((key, position) => (
                      <span
                        key={position}
                        className={cn("flex min-w-0 basis-0 items-center justify-center rounded-md", WIDE.has(key) ? "grow-[3] text-xs" : "grow", isPad ? "text-xl" : key.length > 1 ? "text-xs" : "text-base", key ? "bg-foreground/10 text-text-primary" : "", key === "Siguiente" && "bg-primary font-semibold text-primary-foreground")}
                      >
                        {key}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div aria-live="polite" className="flex flex-col justify-center gap-5 border-t border-border/50 p-6 lg:border-l lg:border-t-0">
          <div>
            <p className="text-xs text-text-muted">Lo que se ahorra</p>
            <p className="mt-1 text-[15px] leading-relaxed text-text-primary">{field.saves}</p>
          </div>
          <div>
            <p className="text-xs text-text-muted">En el código</p>
            <code className="mt-1 block break-words rounded-lg bg-muted px-2.5 py-2 font-mono text-xs leading-relaxed text-text-primary">{field.code}</code>
          </div>
          <p className="text-sm leading-relaxed text-text-muted">Antes de elegir el teclado, mira si se puede tocar en vez de escribir: una hora, un servicio, una cantidad.</p>
        </div>
      </div>
    </GlowCard>
  );
}
