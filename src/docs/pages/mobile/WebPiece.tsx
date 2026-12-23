import * as React from "react";
import { FitToBox } from "../../components/FitToBox";
import { defaultValues } from "../../components/knobValues";
import { findEntry } from "../../registry";

/** La pieza de la web tal como abre su ficha: con sus controles por defecto o, sin ellos, el primer ejemplo. */
export function WebPiece({ id, maxHeight = 420 }: { id: string; maxHeight?: number }) {
  const entry = findEntry(id);
  const node = React.useMemo(() => {
    const playground = entry?.playground;
    if (playground) return playground.render(defaultValues(playground.controls) as Parameters<typeof playground.render>[0]);
    return entry?.examples[0]?.render();
  }, [entry]);
  return (
    <FitToBox className="w-full" maxHeight={maxHeight}>
      <div className="flex w-full min-w-0 [justify-content:safe_center]">{node}</div>
    </FitToBox>
  );
}
