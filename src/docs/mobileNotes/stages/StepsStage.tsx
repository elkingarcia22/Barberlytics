import type { CSSProperties } from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { StageBackdrop } from "./StageFrame";
import { SIDES, type NoteSide, type StageProps } from "./sides";

interface Step {
  icon: IconName;
  text: string;
  /** Una orden, un archivo o una carpeta. */
  code?: boolean;
}

/** Dos caminos, uno al lado del otro: para lo que no es una pieza sino una forma de trabajar. */
export function stepsStage(steps: Readonly<Record<NoteSide, readonly Step[]>>) {
  return function StepsStage({ side, onSide }: StageProps) {
    return (
      <StageBackdrop>
        <div className="relative grid h-full grid-cols-2 items-center gap-3 p-3 sm:gap-5 sm:p-6">
          {(Object.keys(SIDES) as NoteSide[]).map((key) => (
            <div key={key} className={cn("relative flex h-full max-h-[400px] flex-col rounded-3xl border bg-popover p-3 transition-[transform,opacity,border-color] duration-700 ease-out-expo motion-reduce:transition-none sm:p-4", key === side ? "border-primary/50 shadow-2xl" : "scale-95 border-border opacity-60")}>
              <p className={cn("flex items-center gap-2 text-xs font-semibold", key === side ? "text-primary" : "text-text-secondary")}>
                <ThemaIcon name={SIDES[key].icon} className="size-4" />
                {SIDES[key].label}
              </p>
              <ol className="mt-3 flex flex-1 flex-col justify-evenly gap-2">
                {steps[key].map((step, index) => (
                  <li key={step.text} className="dos-rise flex min-w-0 flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-3" style={{ "--i": index * 2 } as CSSProperties}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                      <ThemaIcon name={step.icon} className="size-4" />
                    </span>
                    <span className={cn("min-w-0 text-text-primary", step.code ? "font-mono text-xs [overflow-wrap:anywhere]" : "text-sm font-medium leading-snug")}>{step.text}</span>
                  </li>
                ))}
              </ol>
              {key !== side && <button type="button" aria-label={`Traer al frente: ${SIDES[key].label.toLowerCase()}`} onClick={() => onSide(key)} className="absolute inset-0 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />}
            </div>
          ))}
        </div>
      </StageBackdrop>
    );
  };
}
