import { cn } from "@/lib/utils";
import type { SelectionOption } from "@/components/selection";

/** El número de una parte en las anatomías, colocado a mano sobre la pieza. */
export function NumberedPart({ n, className }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute z-raised flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-card", className)}>
      {n}
    </span>
  );
}

/** La misma opción sin su descripción: para las muestras pequeñas de Tipos y Estados. */
export function withoutDescription(option: SelectionOption): SelectionOption {
  return { ...option, description: undefined };
}

export const HISTORY_MOLD = { date: "17 dic 2026", title: "Ficha con el molde de Botón", body: "Tipos, anatomía, estados, teclado y lista propia de accesibilidad." } as const;
