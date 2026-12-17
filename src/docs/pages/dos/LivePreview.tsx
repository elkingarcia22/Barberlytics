import * as React from "react";
import { cn } from "@/lib/utils";
import { FitToBox } from "../../components/FitToBox";
import type { DocEntry } from "../../registry";

/** Si una pieza falla al pintarse en miniatura, la tarjeta sigue en pie con su nombre. */
class PreviewBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Lo que se pinta de una ficha: su playground con los valores por defecto (una sola pieza, la más
 * representativa) o, si no tiene, su primer ejemplo, que a veces es una escala entera.
 */
function renderEntry(entry: DocEntry): React.ReactNode {
  if (entry.playground) {
    const defaults = Object.fromEntries(Object.entries(entry.playground.controls).map(([key, control]) => [key, control.default]));
    return entry.playground.render(defaults as Parameters<typeof entry.playground.render>[0]);
  }
  return entry.examples[0]?.render() ?? null;
}

export interface LivePreviewProps {
  entry: DocEntry;
  /** El alto que tiene la miniatura: la pieza se encoge hasta caber entera, nunca se recorta. */
  maxHeight: number;
  className?: string;
}

/**
 * La pieza real, en miniatura y sin interacción: la portada enseña el sistema con el sistema,
 * no con capturas. Se encoge con `transform` (FitToBox) para que el diseño interno no cambie.
 */
export function LivePreview({ entry, maxHeight, className }: LivePreviewProps) {
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden", className)}>
      <div inert className="pointer-events-none flex w-full items-center justify-center">
        <PreviewBoundary fallback={<span className="font-heading text-2xl font-bold text-text-muted">{entry.name}</span>}>
          <FitToBox maxHeight={maxHeight}>{renderEntry(entry)}</FitToBox>
        </PreviewBoundary>
      </div>
    </div>
  );
}
