import { motion } from "framer-motion";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { MorphDevice, StageFrame } from "./StageFrame";
import { type StageProps } from "./sides";

const WAVE = [8, 16, 24, 14, 28, 18, 10, 22, 12];
const SAYS = { web: "Cobrar, botón", app: "Carlos Pérez, 10:30, Corte" } as const;

/** Lo que recorre el lector y la frase que dice en voz alta. */
export function ReaderStage(props: StageProps) {
  const reduced = useReducedMotion();
  const isApp = props.side === "app";
  const focus = "outline outline-2 outline-offset-2 outline-primary";
  return (
    <StageFrame
      {...props}
      footer={
        <p className="flex items-center gap-3 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          <span aria-hidden className="flex h-7 items-center gap-0.5">
            {WAVE.map((height, index) => (
              <motion.span key={index} className="w-0.5 rounded-full bg-current" style={{ height }} animate={reduced ? undefined : { scaleY: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: index * 0.08 }} />
            ))}
          </span>
          «{SAYS[props.side]}»
        </p>
      }
    >
      <MorphDevice side={props.side}>
        <div className="flex flex-1 flex-col justify-center gap-3 p-4">
          {["Carlos Pérez", "Julián Mora"].map((name, index) => (
            <div key={name} className={cn("flex items-center gap-3 rounded-xl border border-border bg-card p-3", isApp && index === 0 && focus)}>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-text-primary">{name}</span>
                <span className="text-xs text-text-secondary">10:30 · Corte</span>
              </span>
              {isApp ? <ThemaIcon name="more" className="size-4 text-text-muted" /> : <span className={cn("rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground", index === 0 && focus)}>Cobrar</span>}
            </div>
          ))}
        </div>
      </MorphDevice>
    </StageFrame>
  );
}
