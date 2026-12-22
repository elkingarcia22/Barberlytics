import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { REACH, reachOf, type Reach } from "./mobileData";

/** Hasta dónde llega el pulgar con una mano: cada celda dice qué conviene poner ahí. */
const COLS = 6;
const ROWS = 11;
const HANDS = [
  { value: "right", label: "Mano derecha" },
  { value: "left", label: "Mano izquierda" },
];
const TONE: Readonly<Record<Reach, string>> = { easy: "bg-success/70", stretch: "bg-warning/50", hard: "bg-destructive/40" };
const ORDER: readonly Reach[] = ["easy", "stretch", "hard"];

export function ThumbZone() {
  const [hand, setHand] = React.useState<"left" | "right">("right");
  const [active, setActive] = React.useState<Reach>("easy");
  return (
    <GlowCard className="grid sm:grid-cols-[240px_minmax(0,1fr)]">
      <div className="flex justify-center bg-surface-subtle p-6">
        <div aria-hidden className="grid w-44 gap-1" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
          {Array.from({ length: COLS * ROWS }, (_, index) => {
            const reach = reachOf(((index % COLS) + 0.5) / COLS, (Math.floor(index / COLS) + 0.5) / ROWS, hand);
            return (
              <span
                key={index}
                onPointerEnter={() => setActive(reach)}
                className={cn("aspect-square rounded-md transition-all duration-normal motion-reduce:transition-none", TONE[reach], reach === active ? "opacity-100" : "opacity-30")}
              />
            );
          })}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-5 border-t border-border/50 p-6 sm:border-l sm:border-t-0">
        <SegmentedControl ariaLabel="Mano" size="sm" options={HANDS} value={hand} onChange={(value) => setHand(value === "left" ? "left" : "right")} className="self-start" />
        <div role="group" aria-label="Zonas" className="flex flex-col gap-2">
          {ORDER.map((reach) => (
            <button
              key={reach}
              type="button"
              aria-pressed={reach === active}
              onClick={() => setActive(reach)}
              className={cn("flex gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", reach === active ? "border-primary/60 bg-primary/10" : "border-transparent hover:bg-muted/60")}
            >
              <span className={cn("mt-1 size-3 shrink-0 rounded-full", TONE[reach])} />
              <span>
                <span className="block text-sm font-semibold text-text-primary">{REACH[reach].label}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-text-secondary">{REACH[reach].use}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </GlowCard>
  );
}
