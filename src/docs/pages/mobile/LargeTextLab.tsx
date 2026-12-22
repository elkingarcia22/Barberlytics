import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { LARGE_TEXT_SCALE, TEXT_CAPS, TEXT_STEPS, cappedScale } from "./mobileData";

/** La letra que eligió la persona en su teléfono: el cuerpo crece sin tope; el título y el botón, hasta el suyo. */
const OPTIONS = TEXT_STEPS.map((step) => ({ value: String(step.value), label: step.label }));
const SIZE = { h2: 28, body: 17, chrome: 17 } as const;

export function LargeTextLab() {
  const [value, setValue] = React.useState("1");
  const scale = Number(value);
  const isLarge = scale >= LARGE_TEXT_SCALE;
  const px = (kind: keyof typeof SIZE) => Math.round(SIZE[kind] * cappedScale(scale, TEXT_CAPS[kind]));
  const rows = [
    { label: "Título", size: px("h2"), cap: TEXT_CAPS.h2 },
    { label: "Cuerpo", size: px("body"), cap: TEXT_CAPS.body },
    { label: "Botón", size: px("chrome"), cap: TEXT_CAPS.chrome },
  ];
  return (
    <GlowCard>
      <div className="overflow-x-auto p-5">
        <SegmentedControl ariaLabel="Tamaño de letra del teléfono" size="sm" options={OPTIONS} value={value} onChange={setValue} className="w-max" />
      </div>
      <div className="grid border-t border-border/50 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-h-80 bg-surface-subtle p-5">
          <div className="mx-auto max-w-sm rounded-3xl border border-border/60 bg-background p-4">
            <p className="font-heading font-bold leading-tight text-text-primary" style={{ fontSize: px("h2") }}>
              Hoy
            </p>
            <p className={cn("mt-2 leading-snug text-text-primary", isLarge ? "line-clamp-2" : "truncate")} style={{ fontSize: px("body") }}>
              Carlos Pérez, corte clásico y arreglo de barba
            </p>
            <span className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 py-2 text-center font-semibold leading-tight text-primary-foreground" style={{ fontSize: px("chrome") }}>
              Cobrar cita
            </span>
          </div>
        </div>
        <dl className="flex flex-col justify-center gap-4 border-t border-border/50 p-6 lg:border-l lg:border-t-0">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-3">
              <dt className="text-sm text-text-secondary">
                {row.label}
                <span className="block text-xs text-text-muted">{row.cap ? `Tope: ×${String(row.cap).replace(".", ",")}` : "Sin tope"}</span>
              </dt>
              <dd className="font-heading text-2xl font-bold tabular-nums text-text-primary">{row.size}</dd>
            </div>
          ))}
          <p className="text-sm leading-relaxed text-text-muted">{isLarge ? "Lo que iba en una línea pasa a dos." : "Lo largo se corta con «…»."}</p>
        </dl>
      </div>
    </GlowCard>
  );
}
