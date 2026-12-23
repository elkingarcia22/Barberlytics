import * as React from "react";
import { cn } from "@/lib/utils";
import { routeToHash } from "../../router";
import { GlowCard } from "../dos/DosBits";
import { LAYERS, type Layer } from "./usageData";

/** Qué abre cada cosa, según lo que necesita la persona: cada miniatura tapa lo que tapa de verdad. */
const SHAPE: Readonly<Record<Layer["id"], string>> = {
  screen: "inset-0",
  sheet: "inset-x-0 bottom-0 h-3/5 rounded-t-lg",
  menu: "right-2 top-5 h-10 w-12 rounded-md",
  alert: "inset-x-2.5 top-1/2 h-9 -translate-y-1/2 rounded-md",
  toast: "inset-x-2 top-2 h-4 rounded-full",
};
/** Con estas abiertas, lo de atrás no se toca. */
const BLOCKS: ReadonlySet<Layer["id"]> = new Set(["sheet", "alert"]);

export function LayerPicker() {
  const [openId, setOpenId] = React.useState<Layer["id"]>("sheet");
  const open = LAYERS.find((layer) => layer.id === openId) ?? LAYERS[0];
  return (
    <GlowCard>
      <div role="group" aria-label="Qué necesita la persona" className="flex gap-2 overflow-x-auto p-4 sm:grid sm:grid-cols-5">
        {LAYERS.map((layer) => {
          const isOpen = layer.id === openId;
          return (
            <button
              key={layer.id}
              type="button"
              aria-pressed={isOpen}
              onClick={() => setOpenId(layer.id)}
              className={cn("flex w-32 shrink-0 flex-col items-center gap-3 rounded-2xl px-2 py-4 text-center transition-colors sm:w-auto sm:shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", isOpen ? "bg-primary/10" : "hover:bg-muted/60")}
            >
              <span aria-hidden className="relative block h-32 w-[4.5rem] overflow-hidden rounded-xl border border-border bg-background">
                <span className="absolute inset-x-2 top-3 flex flex-col gap-2">
                  {[1, 2, 3, 4, 5].map((line) => (
                    <span key={line} className="h-2 rounded-full bg-foreground/15" />
                  ))}
                </span>
                {BLOCKS.has(layer.id) && <span className="absolute inset-0 bg-foreground/10" />}
                <span className={cn("absolute transition-colors", SHAPE[layer.id], isOpen ? "bg-primary" : "bg-text-muted")} />
              </span>
              <span className="text-sm font-semibold leading-snug text-text-primary">{layer.need}</span>
            </button>
          );
        })}
      </div>
      <div key={open.id} aria-live="polite" className="dos-rise flex flex-col gap-3 border-t border-border/50 bg-surface-subtle p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-heading text-2xl font-bold text-text-primary">{open.name}</h3>
          <a href={routeToHash({ kind: "component", id: open.piece })} className="shrink-0 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            Ver ficha
          </a>
        </div>
        <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">{open.when}</p>
        <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">
          <span className="font-semibold text-text-primary">Se cierra. </span>
          {open.closes}
        </p>
      </div>
    </GlowCard>
  );
}
