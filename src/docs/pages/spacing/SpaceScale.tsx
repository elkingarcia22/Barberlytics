import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useTheme, type DensityScale } from "@/themes";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { ALIASES, DENSITIES, STEPS, densityStyle, densityValues, type AliasId } from "./spaceData";

/** El paso más grande en la densidad amplia: 16 × 4,5 px. Es el 100 % de las barras. */
const MAX_PX = 72;

const DENSITY_OPTIONS = DENSITIES.map((item) => ({ value: item.value, label: item.label }));

/* ── La escala ─────────────────────────────────────────────────────────────────────────── */

/** Los diez pasos como barras. La densidad se prueba aquí; el tema no cambia. */
export function ScaleBars() {
  const { density: themeDensity } = useTheme();
  const [density, setDensity] = React.useState<DensityScale>(themeDensity);
  const values = densityValues(density);
  const reduced = useReducedMotion();
  const current = DENSITIES.find((item) => item.value === density);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl options={DENSITY_OPTIONS} value={density} onChange={(value) => setDensity(value as DensityScale)} ariaLabel="Densidad de la muestra" />
        <span className="text-sm text-text-secondary">
          Unidad <strong className="font-semibold tabular-nums text-text-primary">{values["--space-unit"]}</strong> · {current?.factor} · {current?.use}
        </span>
      </div>
      <GlowCard className="p-6">
        <ul className="space-y-3">
          {STEPS.map((step) => {
            const token = `--space-${step}`;
            const px = parseFloat(values[token]);
            return (
              <li key={token} className="grid grid-cols-[88px_56px_minmax(0,1fr)] items-center gap-3">
                <code className="font-mono text-[11px] font-semibold text-primary">{token}</code>
                <span className="font-mono text-[11px] tabular-nums text-text-muted">{values[token]}</span>
                <span className="relative h-3 max-w-[288px]">
                  <span
                    aria-hidden
                    className={cn("absolute inset-0 origin-left rounded-sm bg-brand-gradient", !reduced && "transition-transform duration-500 ease-out-expo")}
                    style={{ transform: `scaleX(${px / MAX_PX})` }}
                  />
                </span>
              </li>
            );
          })}
        </ul>
      </GlowCard>
      <p className="text-sm text-text-secondary">
        Tu tema usa la densidad <strong className="text-text-primary">{DENSITIES.find((item) => item.value === themeDensity)?.label.toLowerCase()}</strong>. Para cambiarla en toda la app, abre el selector de tema.
      </p>
    </div>
  );
}

/* ── Los alias, medidos sobre una pantalla ─────────────────────────────────────────────── */

const TINT = "bg-primary/25";

/**
 * Una pantalla de agenda en miniatura. Al elegir un alias, el aire que ese alias pone se pinta:
 * el contenedor se tiñe y lo de dentro lo tapa, así lo que queda de color es justo el hueco.
 */
export function AliasMeter() {
  const [alias, setAlias] = React.useState<AliasId>("card");
  const { density } = useTheme();
  const values = densityValues(density);
  const item = ALIASES.find((entry) => entry.id === alias) ?? ALIASES[0];
  const is = (id: AliasId) => alias === id;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className={cn("self-start overflow-hidden rounded-3xl border border-border/60 transition-colors", is("page") ? TINT : "bg-background")} style={{ ...densityStyle(density), paddingInline: "var(--space-page)" }}>
        <div className="bg-background py-5">
          <div className={cn("flex flex-col transition-colors", is("section") ? TINT : "bg-background")} style={{ gap: "var(--space-section)" }}>
            <div className="bg-background">
              <p className="text-lg font-semibold text-text-primary">Agenda de hoy</p>
              <p className="text-xs text-text-muted">Martes · 3 barberos</p>
            </div>
            <div className={cn("rounded-2xl border border-border/60 p-card transition-colors", is("card") ? TINT : "bg-card")}>
              <div className={cn("transition-colors", is("stack") ? TINT : "bg-card", "space-y-stack")}>
                {[
                  { who: "Andrés Gómez", what: "Corte clásico · Mateo Ruiz", hour: "10:30" },
                  { who: "Carlos Rojas", what: "Barba · Daniela Osorio", hour: "11:15" },
                ].map((row) => (
                  <div key={row.who} className="flex items-center justify-between gap-3 bg-card">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-text-primary">{row.who}</span>
                      <span className="block truncate text-xs text-text-muted">{row.what}</span>
                    </span>
                    <span className="text-sm tabular-nums text-text-secondary">{row.hour}</span>
                  </div>
                ))}
                <div className={cn("flex flex-wrap items-center bg-card transition-colors gap-inline", is("inline") && TINT)}>
                  <Button size="sm" tabIndex={-1}>
                    <ThemaIcon name="check" />
                    Cobrar
                  </Button>
                  <Button size="sm" variant="outline" tabIndex={-1}>
                    Reagendar
                  </Button>
                  <Badge variant="positive">SMS enviado</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {ALIASES.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setAlias(entry.id)}
            onPointerEnter={() => setAlias(entry.id)}
            aria-pressed={is(entry.id)}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              is(entry.id) ? "border-primary/60 bg-primary/10" : "border-transparent hover:bg-muted"
            )}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-text-primary">{entry.name}</span>
              <code className="block font-mono text-[11px] text-primary">{entry.cls}</code>
            </span>
            <span className="shrink-0 font-mono text-xs tabular-nums text-text-muted">{values[entry.token]}</span>
          </button>
        ))}
        <p className="px-1 pt-2 text-sm leading-relaxed text-text-secondary">{item.use}</p>
      </div>
    </div>
  );
}
