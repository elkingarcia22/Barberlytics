import * as React from "react";

import { entrySamples } from "../components/entryCases";
import { FitToBox } from "../components/FitToBox";
import { WebPiece } from "../pages/mobile/WebPiece";
import type { DocEntry } from "../registry/types";

/** La misma muestra en la web («tipos.default») o, si la ficha no la tiene, la pieza tal como abre su ficha. */
export function WebSample({ entry, scene, maxHeight }: { entry: DocEntry; scene?: string; maxHeight: number }) {
  const node = React.useMemo(() => {
    const [section, id] = scene?.split(".") ?? [];
    const samples: Readonly<Record<string, ReturnType<typeof entrySamples>["tipos"]>> = entrySamples(entry);
    return samples[section]?.find((item) => item.id === id)?.render();
  }, [entry, scene]);
  if (!node) return <WebPiece id={entry.id} maxHeight={maxHeight} />;
  return (
    <FitToBox className="w-full" maxHeight={maxHeight}>
      <div className="flex w-full min-w-0 [justify-content:safe_center]">{node}</div>
    </FitToBox>
  );
}
