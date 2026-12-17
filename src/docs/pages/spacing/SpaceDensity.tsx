import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/themes";
import { useElementHeight } from "@/lib/useElementHeight";
import { cn } from "@/lib/utils";
import { DENSITIES, densityStyle } from "./spaceData";

const ROWS = [
  { who: "Andrés Gómez", what: "Corte clásico · $30.000", barber: "Mateo Ruiz", hour: "10:30", state: "Confirmada" },
  { who: "Carlos Rojas", what: "Barba · $15.000", barber: "Daniela Osorio", hour: "11:15", state: "Pendiente" },
  { who: "Julián Mora", what: "Corte y barba · $45.000", barber: "Santiago Pérez", hour: "12:00", state: "Confirmada" },
];

/** La misma agenda con los alias de una densidad. Mide lo que ocupa. */
function AgendaSample({ density, label, factor, isTheme }: { density: (typeof DENSITIES)[number]["value"]; label: string; factor: string; isTheme: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const height = useElementHeight(ref);
  return (
    <figure className="min-w-0">
      <figcaption className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-text-primary">
          {label} <span className="font-normal text-text-muted">{factor}</span>
          {isTheme && <span className="ml-1.5 text-[11px] font-medium text-primary">tu tema</span>}
        </span>
        <span className="font-mono text-xs tabular-nums text-text-secondary">{Math.round(height)} px</span>
      </figcaption>
      <div ref={ref} className="rounded-2xl border border-border/60 bg-card p-card" style={densityStyle(density)}>
        <ul className="space-y-stack">
          {ROWS.map((row) => (
            <li key={row.who} className="flex items-center justify-between gap-inline">
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-text-primary">{row.who}</span>
                <span className="block truncate text-xs text-text-muted">
                  {row.what} · {row.barber}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-sm tabular-nums text-text-secondary">{row.hour}</span>
                <Badge variant={row.state === "Confirmada" ? "positive" : "warning"}>{row.state}</Badge>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

/**
 * Las tres densidades lado a lado, con la altura medida en vivo. Lo único que cambia son los
 * alias: ningún componente se toca.
 */
export function DensityCompare() {
  const { density } = useTheme();
  const [focus, setFocus] = React.useState<string | null>(null);
  return (
    <div className="grid gap-5 md:grid-cols-3" onPointerLeave={() => setFocus(null)}>
      {DENSITIES.map((item) => (
        <div
          key={item.value}
          onPointerEnter={() => setFocus(item.value)}
          className={cn("transition-opacity duration-300", focus && focus !== item.value && "opacity-50")}
        >
          <AgendaSample density={item.value} label={item.label} factor={item.factor} isTheme={item.value === density} />
          <p className="mt-2 text-xs text-text-muted">{item.use}</p>
        </div>
      ))}
    </div>
  );
}
