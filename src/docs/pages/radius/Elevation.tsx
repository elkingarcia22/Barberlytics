import * as React from "react";
import { cn } from "@/lib/utils";
import { BORDERS } from "./radiusData";

/* ── Bordes ────────────────────────────────────────────────────────────────────────────── */

/** Tres bordes, sin sombra: delimitar con un borde sutil antes que con elevación. */
export function BorderTrio() {
  const [hover, setHover] = React.useState<number | null>(null);
  return (
    <ul className="grid gap-4 sm:grid-cols-3">
      {BORDERS.map((item, i) => (
        <li
          key={item.cls}
          onPointerEnter={() => setHover(i)}
          onPointerLeave={() => setHover(null)}
          className={cn("rounded-2xl border bg-card p-5 transition-opacity", item.cls, hover !== null && hover !== i && "opacity-50")}
        >
          <p className="text-sm font-semibold text-text-primary">{item.name}</p>
          <code className="mt-0.5 block font-mono text-[11px] text-primary">{item.cls}</code>
          <p className="mt-2 text-sm leading-snug text-text-secondary">{item.use}</p>
        </li>
      ))}
    </ul>
  );
}
