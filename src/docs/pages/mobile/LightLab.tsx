import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { LevelChip } from "../dos/contrastKit";
import { measure, ratioUnderVeil, useRemeasure, type Measure } from "../dos/contrastMeasure";
import { LIGHTS } from "./accessibilityData";

/** La pantalla con luz encima: mide las tintas del tema activo bajo el mismo velo que se ve. */
const INKS = [
  { id: "primary", label: "Texto principal", sample: "10:30 · Carlos Pérez", className: "text-lg font-semibold text-text-primary" },
  { id: "secondary", label: "Texto de apoyo", sample: "Corte y barba con Andrés", className: "text-[15px] text-text-secondary" },
  { id: "muted", label: "Texto tenue", sample: "Última visita: hace 3 semanas", className: "text-[15px] text-text-muted" },
] as const;
const OPTIONS = LIGHTS.map(({ value, label }) => ({ value, label }));

export function LightLab() {
  const [light, setLight] = React.useState("street");
  const [samples, setSamples] = React.useState<readonly Measure[]>([]);
  const root = React.useRef<HTMLDivElement>(null);
  useRemeasure(() => {
    const nodes = root.current?.querySelectorAll<HTMLElement>("[data-ink]");
    if (nodes) setSamples([...nodes].map(measure));
  });
  const veil = LIGHTS.find((option) => option.value === light)?.veil ?? 0;
  return (
    <GlowCard>
      <div className="overflow-x-auto p-5">
        <SegmentedControl ariaLabel="Cuánta luz hay" size="sm" options={OPTIONS} value={light} onChange={setLight} className="w-max" />
      </div>
      <div className="grid border-t border-border/50 md:grid-cols-2">
        <div className="flex items-center justify-center bg-surface-subtle p-6">
          <div ref={root} className="relative flex w-full max-w-xs flex-col gap-3 overflow-hidden rounded-3xl border border-border/60 bg-background p-6">
            {INKS.map((ink) => (
              <p key={ink.id} data-ink={ink.id} className={ink.className}>
                {ink.sample}
              </p>
            ))}
            <span aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-normal motion-reduce:transition-none" style={{ backgroundColor: "white", opacity: veil }} />
          </div>
        </div>
        <div className="flex flex-col justify-center gap-4 border-t border-border/50 p-6 md:border-l md:border-t-0">
          <dl className="flex flex-col gap-3">
            {INKS.map((ink, index) => {
              const ratio = samples[index] ? ratioUnderVeil(samples[index], veil) : undefined;
              return (
                <div key={ink.id} className="flex items-center justify-between gap-3 border-b border-border/40 pb-3">
                  <dt className="text-sm text-text-secondary">{ink.label}</dt>
                  <dd className={cn("flex items-center gap-3 font-heading text-xl font-bold tabular-nums text-text-primary", !ratio && "invisible")}>
                    {(ratio ?? 1).toFixed(1).replace(".", ",")}
                    <LevelChip ratio={ratio ?? 1} className="w-24 text-center" />
                  </dd>
                </div>
              );
            })}
          </dl>
          <p className="text-[15px] leading-relaxed text-text-secondary">La hora, el nombre y la cifra van siempre en el texto principal. En el tenue, solo lo que se puede perder.</p>
          <p className="text-sm leading-relaxed text-text-muted">Son los colores del tema que tienes puesto. El reflejo es aproximado: sirve para comparar.</p>
        </div>
      </div>
    </GlowCard>
  );
}
