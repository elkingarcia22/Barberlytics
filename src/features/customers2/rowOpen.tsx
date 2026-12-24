import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Cómo se abre una fila de clientes. En pantalla chica, tocándola entera: el nombre solo mide 20 px de alto. En
 * escritorio, y mientras se están marcando filas, el nombre es el botón, como siempre.
 */
export function rowOpen({ compact, selecting, name, open, className = "truncate" }: { compact: boolean; selecting: boolean; name: React.ReactNode; open: () => void; /** El nombre en escritorio. */ className?: string }): { title: React.ReactNode; onClick?: () => void } {
  if (compact && !selecting) return { title: name, onClick: open };
  return {
    title: (
      <button type="button" onClick={open} className={cn("text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50", className)}>
        {name}
      </button>
    ),
  };
}
