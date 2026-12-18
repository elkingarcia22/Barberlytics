import type * as React from "react";
import { ThemaIcon } from "@/icons";
import { useTheme } from "@/themes";
import { cn } from "@/lib/utils";
import { AppointmentCard, ScopedTheme } from "../themes/ThemeScene";
import { SCALES, scaleFactor } from "./radiusData";

/** Las cuatro escalas del tema con la misma cita. Tocar una la pone en toda la app. */
export function RadiusScales() {
  const { preset, resolvedMode, radius, density, font, headingFont, setRadius } = useTheme();
  return (
    <div role="radiogroup" aria-label="Escala de radios de la app" className="grid gap-3 sm:grid-cols-2">
      {SCALES.map((scale, index) => {
        const selected = scale.value === radius;
        return (
          <button
            key={scale.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setRadius(scale.value)}
            className={cn(
              "dos-rise flex flex-col overflow-hidden rounded-3xl border text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected ? "border-primary/60" : "border-border/60 hover:border-border-strong"
            )}
            style={{ "--i": index } as React.CSSProperties}
          >
            <ScopedTheme options={{ preset, mode: resolvedMode, radius: scale.value, density, font, headingFont }} className="flex justify-center bg-background p-6">
              <AppointmentCard />
            </ScopedTheme>
            <span className="flex items-center justify-between gap-3 border-t border-border/60 bg-surface px-5 py-3.5">
              <span className="text-sm font-semibold text-text-primary">{scale.label}</span>
              {selected ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <ThemaIcon name="check" size="xs" />
                  Tu tema
                </span>
              ) : (
                <span className="font-mono text-xs text-text-muted">{scaleFactor(scale.value)}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
