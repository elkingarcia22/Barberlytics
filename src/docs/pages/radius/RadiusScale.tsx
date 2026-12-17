import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useTheme, type RadiusScale as RadiusScaleId } from "@/themes";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { RADII, SCALES, radiusStyle, radiusValues, scaleFactor } from "./radiusData";

const SCALE_OPTIONS = SCALES.map((item) => ({ value: item.value, label: item.label }));

/** La esquina de 96 px en la que se mide el radio, con su círculo de construcción. */
const CORNER = 96;

/* ── La escala ─────────────────────────────────────────────────────────────────────────── */

/**
 * Los siete pasos en fila. La escala del selector de tema se prueba aquí (el tema no cambia) y el
 * paso elegido se mide en grande: una esquina con el círculo que la dibuja.
 */
export function RadiusScale() {
  const { radius: themeScale } = useTheme();
  const [scale, setScale] = React.useState<RadiusScaleId>(themeScale);
  const [index, setIndex] = React.useState(2);
  const values = radiusValues(scale);
  const item = RADII[index];
  const px = parseFloat(values[item.token]) || 0;
  // El dibujo amplía la esquina ×3 para que se lea el radio.
  const drawn = Math.min(CORNER, px * 3);

  return (
    <div className="space-y-6" style={radiusStyle(scale)}>
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl options={SCALE_OPTIONS} value={scale} onChange={(value) => setScale(value as RadiusScaleId)} ariaLabel="Escala de radios de la muestra" />
        <span className="text-sm text-text-secondary">
          {scaleFactor(scale)} sobre la base · tu tema: <strong className="font-semibold text-text-primary">{SCALES.find((entry) => entry.value === themeScale)?.label.toLowerCase()}</strong>
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-4 xl:grid-cols-7" aria-label="Pasos de radio">
          {RADII.map((entry, i) => (
            <li key={entry.token}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                onPointerEnter={() => setIndex(i)}
                aria-pressed={i === index}
                className={cn("flex w-full flex-col items-center gap-2 rounded-xl px-1 py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", i === index ? "bg-primary/10" : "hover:bg-muted")}
              >
                <span className={cn("size-12 border-2 transition-colors", i === index ? "border-primary bg-primary/15" : "border-border bg-surface")} style={{ borderRadius: `var(${entry.token})` }} />
                <code className="font-mono text-[10px] text-text-secondary">{entry.token.replace("--radius-", "")}</code>
                <span className="font-mono text-[10px] tabular-nums text-text-muted">{values[entry.token]}</span>
              </button>
            </li>
          ))}
        </ul>

        <GlowCard className="flex items-center gap-6 p-6">
          {/* La esquina ampliada: el cuadrado de la izquierda arriba y el círculo que traza su curva. */}
          <div className="relative shrink-0 overflow-hidden" style={{ width: CORNER + 24, height: CORNER + 24 }} aria-hidden>
            <div className="absolute left-3 top-3 border-l-2 border-t-2 border-primary" style={{ width: CORNER, height: CORNER, borderTopLeftRadius: drawn }} />
            {drawn > 0 && <div className="absolute rounded-full border border-dashed border-primary/50" style={{ left: 12, top: 12, width: drawn * 2, height: drawn * 2 }} />}
            <span className="absolute left-3 top-0 font-mono text-[9px] text-text-muted">×3</span>
          </div>
          <div className="min-w-0">
            <code className="block font-mono text-sm font-semibold text-primary">{item.cls}</code>
            <p className="mt-1 font-heading text-3xl font-bold tabular-nums text-text-primary">{values[item.token]}</p>
            <p className="mt-1 text-sm leading-snug text-text-secondary">{item.use}</p>
            <p className="mt-2 font-mono text-[11px] text-text-muted">
              base {item.base}px {scaleFactor(scale)}
            </p>
          </div>
        </GlowCard>
      </div>
    </div>
  );
}

/* ── Anidado ───────────────────────────────────────────────────────────────────────────── */

/**
 * La regla que sostiene la escala: lo de dentro nunca es más redondo que lo que lo contiene.
 * El interruptor invierte los radios para que se vea el error.
 */
export function NestedRadii() {
  const [broken, setBroken] = React.useState(false);
  const layers = broken
    ? { panel: "rounded-md", card: "rounded-3xl", control: "rounded-full", label: ["md", "3xl", "full"] }
    : { panel: "rounded-3xl", card: "rounded-xl", control: "rounded-md", label: ["3xl", "xl", "md"] };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
      <div className={cn("border border-border/60 bg-surface p-5 shadow-drawer", layers.panel)}>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-text-primary">Cobro de la cita</p>
          <span className="font-mono text-[10px] text-text-muted">panel {layers.label[0]}</span>
        </div>
        <div className={cn("border border-border/60 bg-card p-4", layers.card)}>
          <div className="flex items-start justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-text-primary">Julián Mora</span>
              <span className="block text-xs text-text-muted">Corte y barba · Santiago Pérez</span>
            </span>
            <Badge variant="positive">Atendido</Badge>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-lg font-semibold tabular-nums text-text-primary">$45.000</span>
            <Button size="sm" tabIndex={-1} className={layers.control}>
              Cobrar
            </Button>
          </div>
          <span className="mt-2 block text-right font-mono text-[10px] text-text-muted">
            tarjeta {layers.label[1]} · botón {layers.label[2]}
          </span>
        </div>
      </div>
      <div className="space-y-3">
        <label className="flex items-center gap-3">
          <Switch checked={broken} onCheckedChange={setBroken} />
          <span className="text-sm font-medium text-text-primary">Invertir los radios</span>
        </label>
        <p className="text-sm leading-relaxed text-text-secondary">
          {broken
            ? "La tarjeta es más redonda que el panel que la contiene y el botón es una píldora: las esquinas chocan y el bloque parece de otro producto."
            : "Panel 3xl, tarjeta xl, botón md (24, 14 y 10 px en la escala normal): cada capa un poco menos redonda que la de fuera. Por eso la escala está declarada entera en tailwind.config.js; con 2xl y 3xl por defecto, rounded-lg salía más redondo que rounded-2xl."}
        </p>
      </div>
    </div>
  );
}
