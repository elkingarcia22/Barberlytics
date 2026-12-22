import * as React from "react";

import { AnatomyStage } from "../components/AnatomyStage";
import { NativeScene } from "./NativeScene";
import type { NativeScenePart } from "./nativeScenes";
import { locatePartIn } from "./partLocator";

interface NativeAnatomyProps {
  /** La pieza de la app (`nativeDemoId`). */
  piece: string;
  scene: string;
  title: string;
  parts: readonly NativeScenePart[];
  hug?: boolean;
}

/** La anatomía de la web con la pieza de la app: el escenario busca cada parte dentro del marco y le pone su número. */
export function NativeAnatomy({ piece, scene, title, parts, hug }: NativeAnatomyProps) {
  const frame = React.useRef<HTMLIFrameElement>(null);
  // Cada vez que la pieza cambia de tamaño o de tema, sus partes se vuelven a buscar.
  const [version, setVersion] = React.useState(0);
  const onSettle = React.useCallback(() => setVersion((current) => current + 1), []);
  const marks = React.useMemo(() => parts.map((part) => part.mark), [parts]);
  const locate = React.useMemo(
    () => (index: number) => {
      const node = version > 0 ? frame.current : null;
      const inside = node?.contentDocument;
      const part = parts[index];
      const box = inside?.body && part ? locatePartIn(inside, part.at) : null;
      if (!node || !box) return null;
      // La ficha encoge la pieza si no cabe: lo que mide dentro del marco se lleva a esa escala.
      const outer = node.getBoundingClientRect();
      const scale = node.offsetWidth ? outer.width / node.offsetWidth : 1;
      const left = Math.max(box.x * scale, 0);
      const top = Math.max(box.y * scale, 0);
      return new DOMRect(outer.left + left, outer.top + top, Math.min((box.x + box.width) * scale, outer.width) - left, Math.min((box.y + box.height) * scale, outer.height) - top);
    },
    [parts, version]
  );
  return (
    <AnatomyStage
      marks={marks}
      locate={locate}
      render={() => (
        <div inert>
          <NativeScene piece={piece} scene={scene} title={title} hug={hug} frameRef={frame} onSettle={onSettle} />
        </div>
      )}
    />
  );
}
