import * as React from "react";
import { cn } from "@/lib/utils";
import { splitByFindings } from "./markPieces";
import type { VoiceFinding } from "./voiceData";

interface MarkedProps {
  text: string;
  findings: readonly VoiceFinding[];
  /** El hallazgo que se está mirando: se resalta y el resto se calma. */
  active?: number | null;
  onHover?: (index: number | null) => void;
}

/** El texto con lo que el revisor encontró subrayado: rojo si es error, ámbar si es aviso. */
export function Marked({ text, findings, active = null, onHover }: MarkedProps) {
  return (
    <>
      {splitByFindings(text, findings).map((piece, position) => {
        if (piece.finding === undefined) return <React.Fragment key={position}>{piece.text}</React.Fragment>;
        const finding = findings[piece.finding];
        const isError = finding.level === "error";
        const isActive = active === piece.finding;
        return (
          <mark
            key={position}
            onPointerEnter={() => onHover?.(piece.finding ?? null)}
            onPointerLeave={() => onHover?.(null)}
            className={cn(
              "voice-mark text-inherit",
              isError ? "bg-destructive/20 shadow-[inset_0_-2px_0_hsl(var(--destructive))]" : "bg-warning/25 shadow-[inset_0_-2px_0_hsl(var(--warning))]",
              isActive && (isError ? "bg-destructive/35" : "bg-warning/45"),
              active !== null && !isActive && "opacity-60"
            )}
          >
            {piece.text}
          </mark>
        );
      })}
    </>
  );
}
