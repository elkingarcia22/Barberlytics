import * as React from "react";
import type { TimeOffPreview } from "./timeOffModel";

/**
 * Pasa a la agenda lo que se está armando y recuerda si ya cambió frente a lo
 * que venía puesto (el tipo solo no cuenta): con cambios, cerrar pregunta antes.
 */
export function usePlacedPreview(onPreview?: (preview: TimeOffPreview | null) => void) {
  const [first, setFirst] = React.useState<string | null>(null);
  const [changed, setChanged] = React.useState(false);
  const preview = React.useCallback(
    (next: TimeOffPreview | null) => {
      onPreview?.(next);
      if (!next) return;
      const placed = JSON.stringify({ ...next, label: null });
      setFirst((current) => current ?? placed);
      if (first !== null && first !== placed) setChanged(true);
    },
    [onPreview, first]
  );
  const markChanged = () => setChanged(true);
  const reset = () => {
    setFirst(null);
    setChanged(false);
  };
  return { preview, changed, markChanged, reset };
}
