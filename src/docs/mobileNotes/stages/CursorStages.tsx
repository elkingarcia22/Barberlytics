import * as React from "react";
import { motion } from "framer-motion";
import { ThemaIcon, type IconName } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { MorphDevice, StageFrame } from "./StageFrame";
import { type StageProps } from "./sides";

/** Lo que señala: el puntero de la web o la huella del dedo, que pulsa. */
function Hand({ side, icon = "handPointer", className }: { side: StageProps["side"]; icon?: IconName; className?: string }) {
  const reduced = useReducedMotion();
  if (side === "web") return <ThemaIcon name={icon} aria-hidden className={cn("pointer-events-none absolute z-10 size-6 text-text-primary", className)} />;
  return (
    <motion.span
      aria-hidden
      className={cn("pointer-events-none absolute z-10 size-10 rounded-full border-2 border-primary bg-primary/25", className)}
      animate={reduced ? undefined : { scale: [1.25, 0.9, 1.25], opacity: [0.35, 1, 0.35] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

const PEOPLE = ["Andrés Gómez", "Carlos Rojas", "Julián Mora"];

export function TapStage(props: StageProps) {
  const isApp = props.side === "app";
  return (
    <StageFrame {...props} footer={<p className="text-sm text-text-secondary">{isApp ? "La flecha lo dice antes de tocar; el color, al pulsar." : "La mano y el color salen al pasar por encima."}</p>}>
      <MorphDevice side={props.side}>
        {PEOPLE.map((name, index) => (
          <div key={name} className={cn("relative flex h-14 items-center justify-between border-b border-border/60 px-4 text-sm text-text-primary", index === 1 && "bg-primary/10")}>
            {name}
            <ThemaIcon name="chevronRight" className={cn("size-4 text-text-muted transition-opacity duration-500", !isApp && "opacity-0")} />
            {index === 1 && <Hand side={props.side} className="right-16 top-1/2 -mt-3" />}
          </div>
        ))}
      </MorphDevice>
    </StageFrame>
  );
}

export function DragStage(props: StageProps) {
  const isApp = props.side === "app";
  const reduced = useReducedMotion();
  return (
    <StageFrame {...props} footer={<p className="text-sm text-text-secondary">Arrastra una fila.</p>}>
      <MorphDevice side={props.side}>
        <div className="grid gap-2 p-4">
          {PEOPLE.map((name) => (
            <motion.div
              key={name}
              drag="y"
              dragSnapToOrigin
              dragElastic={0.6}
              dragConstraints={{ top: -60, bottom: 60 }}
              dragTransition={{ bounceStiffness: 300, bounceDamping: 26 }}
              whileDrag={{ zIndex: 5, scale: isApp && !reduced ? 1.05 : 1, boxShadow: isApp ? "var(--shadow-drawer)" : "none" }}
              className="relative flex h-14 cursor-grab touch-none select-none items-center gap-3 rounded-xl border border-border bg-card px-4 text-sm text-text-primary active:cursor-grabbing"
            >
              <span className="flex-1">{name}</span>
              <span aria-hidden className={cn("grid gap-1 transition-opacity duration-500", !isApp && "opacity-0")}>
                {[0, 1, 2].map((line) => (
                  <span key={line} className="block h-0.5 w-4 rounded-full bg-primary" />
                ))}
              </span>
            </motion.div>
          ))}
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

const HOURS = ["9:00", "9:30", "10:00", "10:30"];
const BUSY = "9:30";

export function SlotStage(props: StageProps) {
  const isApp = props.side === "app";
  const [booked, setBooked] = React.useState<string>();
  return (
    <StageFrame {...props} footer={<p className="text-sm text-text-secondary">{isApp ? "Toca una hora libre." : "Pasa por un hueco: sale la mano y se ilumina."}</p>}>
      <MorphDevice side={props.side}>
        <div className="grid flex-1 grid-rows-4 gap-1.5 p-3">
          {HOURS.map((hour) => {
            const isBusy = hour === BUSY || hour === booked;
            return (
              <button
                key={hour}
                type="button"
                disabled={hour === BUSY}
                onClick={() => setBooked(hour === booked ? undefined : hour)}
                className={cn(
                  "group flex items-center gap-3 rounded-xl border px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isBusy ? "border-primary/40 bg-primary/20 text-text-primary" : isApp ? "border-dashed border-primary/50 text-primary" : "border-transparent text-text-primary hover:bg-muted"
                )}
              >
                <span className="w-11 font-mono text-xs tabular-nums text-text-secondary">{hour}</span>
                {hour === BUSY ? "Carlos Rojas" : hour === booked ? "Cita nueva" : isApp ? "Libre" : <ThemaIcon name="scissors" className="size-4 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />}
              </button>
            );
          })}
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

export function TrackpadStage(props: StageProps) {
  const isApp = props.side === "app";
  const [spot, setSpot] = React.useState({ x: 120, y: 90 });
  return (
    <StageFrame {...props} footer={<p className="text-sm text-text-secondary">Mueve el puntero por la pantalla.</p>}>
      <div
        className="relative h-72 w-full max-w-[420px] cursor-none overflow-hidden rounded-3xl border border-border bg-popover p-5 shadow-2xl"
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          setSpot({ x: event.clientX - box.left, y: event.clientY - box.top });
        }}
      >
        <div className="grid gap-3">
          {PEOPLE.map((name) => (
            <span key={name} className="rounded-xl border border-border/60 bg-card px-4 py-3 text-sm text-text-primary">
              {name}
            </span>
          ))}
        </div>
        <span aria-hidden className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${spot.x}px, ${spot.y}px)` }}>
          {isApp ? <span className="-ml-2.5 -mt-2.5 block size-5 rounded-full bg-foreground/45" /> : <ThemaIcon name="pointer" className="size-6 text-text-primary" />}
        </span>
      </div>
    </StageFrame>
  );
}
