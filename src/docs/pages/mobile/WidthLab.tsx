import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ThemaIcon, type IconName } from "@/icons";
import { COMPACT_MAX_WIDTH } from "@/lib/viewport";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { WIDTH_RULES, WIDTH_STOPS } from "./mobileData";

/** La web al estrecharse: por debajo de 1024 px decide lo mismo que la app. */
const MIN = 320;
const MAX = 1440;
const NAV: readonly IconName[] = ["home", "calendar", "users", "cashRegister", "more"];
const ROWS = ["Andrés Gómez", "Carlos Rojas", "Julián Mora", "Mateo Vargas"];

export function WidthLab() {
  const [width, setWidth] = React.useState(375);
  const isCompact = width <= COMPACT_MAX_WIDTH;
  return (
    <GlowCard>
      <div className="flex justify-center overflow-hidden bg-surface-subtle p-5">
        <Screen width={width} isCompact={isCompact} />
      </div>
      <div className="flex flex-col gap-5 border-t border-border/50 p-6">
        <div className="flex items-center gap-5">
          <Slider aria-label="Ancho de la ventana" min={MIN} max={MAX} step={1} value={[width]} onValueChange={([value]) => setWidth(value)} />
          <span className="w-20 shrink-0 text-right font-heading text-xl font-bold tabular-nums text-text-primary">{width}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {WIDTH_STOPS.map((stop) => (
            <Button key={stop.width} size="sm" variant={width === stop.width ? "default" : "outline"} onClick={() => setWidth(stop.width)}>
              {stop.label}
            </Button>
          ))}
        </div>
        <dl aria-live="polite" className="grid gap-x-8 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
          {WIDTH_RULES.map((rule) => (
            <div key={rule.what} className="flex items-baseline justify-between gap-3 border-b border-border/40 pb-2">
              <dt className="text-sm text-text-muted">{rule.what}</dt>
              <dd className="text-right text-sm font-semibold text-text-primary">{isCompact ? rule.compact : rule.wide}</dd>
            </div>
          ))}
        </dl>
      </div>
    </GlowCard>
  );
}

/** Una pantalla esquemática a escala: solo lo que cambia con el ancho. */
function Screen({ width, isCompact }: { width: number; isCompact: boolean }) {
  return (
    <div aria-hidden style={{ width: `${Math.max(24, (width / MAX) * 100)}%` }} className="flex h-64 min-w-40 overflow-hidden rounded-2xl border border-border bg-background">
      {!isCompact && (
        <div className="flex w-12 shrink-0 flex-col items-center gap-4 border-r border-border/60 bg-card py-4">
          {NAV.map((icon, index) => (
            <ThemaIcon key={icon} name={icon} className={cn("size-4", index === 2 ? "text-primary" : "text-text-muted")} />
          ))}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="px-3 pb-2 pt-3 text-sm font-bold text-text-primary">Clientes</p>
        <div className="flex-1 overflow-hidden px-3 text-[11px]">
          {ROWS.map((name) => (
            <div key={name} className={cn("flex items-center gap-2 border-b border-border/50", isCompact ? "py-2" : "py-1.5")}>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-text-primary">{name}</span>
                {isCompact && <span className="block truncate text-text-muted">Hace 3 semanas</span>}
              </span>
              {!isCompact && <span className="w-1/4 truncate text-text-muted">Hace 3 semanas</span>}
              {!isCompact && <span className="w-1/5 truncate text-text-muted">Andrés B.</span>}
              <span className="tabular-nums text-text-secondary">$45.000</span>
            </div>
          ))}
        </div>
        {isCompact && (
          <div className="flex items-center justify-around border-t border-border/60 bg-card py-2.5">
            {NAV.map((icon, index) => (
              <ThemaIcon key={icon} name={icon} className={cn("size-4", index === 2 ? "text-primary" : "text-text-muted")} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
