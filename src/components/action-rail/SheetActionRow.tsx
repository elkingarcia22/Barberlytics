import * as React from "react";
import { Check } from "@/icons/glyphs/Check";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { cn } from "@/lib/utils";

export interface SheetActionRowProps {
  label: string;
  icon?: React.ReactNode;
  /** Una línea debajo: por qué no se puede, o qué pasa al elegirla. */
  description?: string;
  /** A la derecha: cómo está ahora («Semana», «3 sin leer»). */
  value?: React.ReactNode;
  tone?: "default" | "danger";
  /** Es una opción y está elegida: lleva el visto. Con `false`, se lee como sin marcar. */
  selected?: boolean;
  /** Abre otra página de la misma hoja. */
  opens?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

/** Una fila de una hoja en pantalla chica: icono, nombre entero y cómo está. Mide 48 y nunca corta su texto. */
export function SheetActionRow({ label, icon, description, value, tone = "default", selected, opens = false, disabled = false, onSelect }: SheetActionRowProps) {
  const danger = tone === "danger";
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-12 w-full items-center gap-3 px-4 py-2.5 text-left text-base transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-surface-muted disabled:pointer-events-none",
        danger ? "text-status-negative" : "text-text-primary"
      )}
    >
      {icon && <span className={cn("flex size-6 shrink-0 items-center justify-center [&_svg]:size-5", !danger && "text-text-muted", disabled && "opacity-40")}>{icon}</span>}
      {/* Si el nombre y cómo está no caben en una línea, lo segundo baja: ninguno se corta ni se pisa. */}
      <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
        <span className={cn("leading-snug", disabled && "opacity-40")}>{label}</span>
        {value && <span className="text-sm text-text-secondary">{value}</span>}
        {description && <span className="w-full text-sm leading-snug text-text-secondary">{description}</span>}
      </span>
      {selected && <Check className="size-5 shrink-0 text-primary" strokeWidth={2.5} />}
      {opens && <ChevronRight className="size-4 shrink-0 text-text-muted" />}
    </button>
  );
}

/** Un bloque de filas de la hoja: borde, una línea entre filas y su título alineado con el texto. */
export function SheetActionGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section>
      {title && <h3 className="px-4 pb-1.5 text-sm font-medium text-text-secondary">{title}</h3>}
      <div className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">{children}</div>
    </section>
  );
}
