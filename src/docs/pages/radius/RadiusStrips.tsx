import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { useTheme, type RadiusScale as RadiusScaleId } from "@/themes";
import { cn } from "@/lib/utils";
import { RADII, SCALES, radiusStyle, radiusValues, scaleFactor } from "./radiusData";

const SCALE_OPTIONS = SCALES.map((item) => ({ value: item.value, label: item.label }));
/** La esquina se dibuja ×3 para que se lea; el lado del dibujo. */
const ZOOM = 3;
const CORNER = 120;

/** La esquina ampliada con el círculo que traza su curva. */
function Corner({ px }: { px: number }) {
  const r = Math.min(CORNER, px * ZOOM);
  return (
    <svg aria-hidden viewBox={`-6 -6 ${CORNER + 12} ${CORNER + 12}`} className="size-28 shrink-0 overflow-visible sm:size-32">
      {r > 0 && <circle cx={r} cy={r} r={r} fill="none" stroke="hsl(var(--primary) / 0.45)" strokeWidth={1.5} strokeDasharray="4 5" />}
      {r > 0 && <circle cx={r} cy={r} r={2.5} fill="hsl(var(--primary))" />}
      <path d={`M0 ${CORNER} V${r} ${r > 0 ? `A${r} ${r} 0 0 1 ${r} 0` : ""} H${CORNER}`} fill="none" stroke="hsl(var(--primary))" strokeWidth={4} strokeLinecap="round" />
    </svg>
  );
}

/**
 * Los siete radios en franjas: cada franja tiene el radio que nombra, y la abierta mide su esquina.
 * La escala se prueba aquí sin tocar el tema.
 */
export function RadiusStrips() {
  const { radius: themeScale } = useTheme();
  const [scale, setScale] = React.useState<RadiusScaleId>(themeScale);
  const [open, setOpen] = React.useState(2);
  const values = radiusValues(scale);
  const current = RADII[open];

  return (
    <div className="flex flex-col gap-4" style={radiusStyle(scale)}>
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl options={SCALE_OPTIONS} value={scale} onChange={(value) => setScale(value as RadiusScaleId)} ariaLabel="Escala de radios de la muestra" />
        <span className="font-mono text-xs text-text-muted">{scaleFactor(scale)} sobre la base</span>
      </div>
      <div role="radiogroup" aria-label="Pasos de radio" className="flex h-[600px] flex-col gap-2 sm:h-[300px] sm:flex-row">
        {RADII.map((item, index) => {
          const selected = index === open;
          return (
            <button
              key={item.token}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${item.cls}, ${values[item.token]}`}
              onClick={() => setOpen(index)}
              className={cn(
                "dos-spill relative flex min-h-0 min-w-0 basis-0 overflow-hidden border-2 p-4 text-left transition-[flex-grow,border-color,background-color,border-radius] duration-700 ease-out-expo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
                selected ? "grow-[4.5] border-primary bg-primary/10" : "grow border-border bg-surface hover:grow-[1.25] hover:border-border-strong"
              )}
              style={{ borderRadius: `var(${item.token})`, "--i": index } as React.CSSProperties}
            >
              {selected ? (
                <span key={`${item.token}-${scale}`} className="dos-rise flex size-full items-center gap-5">
                  <Corner px={parseFloat(values[item.token]) || 0} />
                  <span className="min-w-0">
                    <code className="block font-mono text-sm font-semibold text-primary">{item.cls}</code>
                    <span className="mt-1 block font-heading text-4xl font-bold tabular-nums text-text-primary">{values[item.token]}</span>
                    <span className="mt-1 hidden text-sm leading-snug text-text-secondary sm:block">{item.use}</span>
                  </span>
                </span>
              ) : (
                <span className="flex size-full items-center justify-between gap-2 sm:flex-col sm:items-start">
                  <code className="font-mono text-xs font-semibold text-text-secondary">{item.token.replace("--radius-", "")}</code>
                  <span className="font-mono text-[11px] tabular-nums text-text-muted">{values[item.token]}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p key={current.token} className="dos-rise text-sm text-text-secondary sm:hidden">
        {current.use}
      </p>
    </div>
  );
}
