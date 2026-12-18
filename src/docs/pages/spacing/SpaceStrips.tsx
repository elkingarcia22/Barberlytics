import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { useTheme, type DensityScale } from "@/themes";
import { cn } from "@/lib/utils";
import { DENSITIES, STEPS, densityStyle, densityValues } from "./spaceData";

const DENSITY_OPTIONS = DENSITIES.map((item) => ({ value: item.value, label: item.label }));

/** Dos bloques separados por el paso, con la cota pintada entre ellos. */
function Measure({ px }: { px: string }) {
  return (
    <span aria-hidden className="flex items-center">
      <span className="size-12 rounded-xl border border-border/60 bg-surface-muted" />
      <span className="relative flex h-12 items-center" style={{ width: px }}>
        <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-primary" />
        <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 bg-primary" />
        <span className="absolute right-0 top-1/2 h-4 w-0.5 -translate-y-1/2 bg-primary" />
      </span>
      <span className="size-12 rounded-xl border border-border/60 bg-surface-muted" />
    </span>
  );
}

/**
 * Los diez pasos en franjas: cada franja cerrada lleva una barra del tamaño real; la abierta mide
 * el paso entre dos bloques. La densidad se prueba aquí sin tocar el tema.
 */
export function SpaceStrips() {
  const { density: themeDensity } = useTheme();
  const [density, setDensity] = React.useState<DensityScale>(themeDensity);
  const [open, setOpen] = React.useState(3);
  const values = densityValues(density);
  const factor = DENSITIES.find((item) => item.value === density)?.factor;

  return (
    <div className="flex flex-col gap-4" style={densityStyle(density)}>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl options={DENSITY_OPTIONS} value={density} onChange={(value) => setDensity(value as DensityScale)} ariaLabel="Densidad de la muestra" />
        <span className="font-mono text-xs text-text-muted">
          unidad {values["--space-unit"]} · {factor}
        </span>
      </div>
      <div role="radiogroup" aria-label="Pasos de espaciado" className="flex h-[640px] flex-col gap-2 lg:h-[280px] lg:flex-row">
        {STEPS.map((step, index) => {
          const token = `--space-${step}`;
          const selected = index === open;
          return (
            <button
              key={token}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${token}, ${values[token]}`}
              onClick={() => setOpen(index)}
              className={cn(
                "dos-spill relative flex min-h-0 min-w-0 basis-0 overflow-hidden rounded-2xl border p-4 text-left transition-[flex-grow,border-color,background-color] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
                selected ? "grow-[5] border-primary/60 bg-primary/10" : "grow border-border/60 bg-surface hover:grow-[1.25] hover:border-border-strong"
              )}
              style={{ "--i": index } as React.CSSProperties}
            >
              {selected ? (
                <span key={`${token}-${density}`} className="dos-rise flex size-full flex-row items-center gap-5 lg:flex-col lg:items-start lg:justify-center lg:gap-5">
                  <Measure px={values[token]} />
                  <span>
                    <code className="block font-mono text-sm font-semibold text-primary">{token}</code>
                    <span className="mt-1 block font-heading text-4xl font-bold tabular-nums text-text-primary">{values[token]}</span>
                    <span className="mt-0.5 block font-mono text-[11px] text-text-muted">
                      {step} × {values["--space-unit"]}
                    </span>
                  </span>
                </span>
              ) : (
                <span className="flex size-full items-center justify-between gap-3 lg:flex-col lg:items-start">
                  <code className="font-mono text-xs font-semibold text-text-secondary">{step}</code>
                  <span aria-hidden className="h-1.5 w-[var(--s)] rounded-full bg-primary/70 lg:h-[var(--s)] lg:w-1.5" style={{ "--s": values[token] } as React.CSSProperties} />
                  <span className="font-mono text-[11px] tabular-nums text-text-muted">{values[token]}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
