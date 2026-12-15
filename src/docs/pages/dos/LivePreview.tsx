import * as React from "react";
import { cn } from "@/lib/utils";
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

/** Lo que se pinta de una ficha: su primer ejemplo o, si no tiene, su playground con los valores por defecto. */
function renderEntry(entry: DocEntry): React.ReactNode {
  const example = entry.examples[0];
  if (example) return example.render();
  if (entry.playground) {
    const defaults = Object.fromEntries(Object.entries(entry.playground.controls).map(([key, control]) => [key, control.default]));
    return entry.playground.render(defaults as Parameters<typeof entry.playground.render>[0]);
  }
  return null;
}

export interface LivePreviewProps {
  entry: DocEntry;
  /** Escala de la miniatura. */
  scale?: number;
  className?: string;
}

/**
 * La pieza real, en miniatura y sin interacción: la portada enseña el sistema con el sistema,
 * no con capturas. Se escala con `transform` para que el diseño interno no cambie.
 */
export function LivePreview({ entry, scale = 0.78, className }: LivePreviewProps) {
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden", className)}>
      <div
        inert
        className="pointer-events-none flex origin-center items-center justify-center"
        style={{ transform: `scale(${scale})`, width: `${100 / scale}%` }}
      >
        <PreviewBoundary fallback={<span className="font-heading text-2xl font-bold text-text-muted">{entry.name}</span>}>
          {renderEntry(entry)}
        </PreviewBoundary>
      </div>
    </div>
  );
}
