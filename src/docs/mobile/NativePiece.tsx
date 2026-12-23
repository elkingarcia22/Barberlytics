import * as React from "react";

import { NativeFrame } from "./NativeFrame";
import { frameHeight, knownSize, nativePreviewUrl, type NativeTheme } from "./nativePreview";
import { useNativeFrame } from "./useNativeFrame";

interface NativePieceProps {
  /** La demo de la app (`nativeDemoId`). */
  id: string;
  name: string;
  /** Lo que se cambia respecto al tema de la doc: el modo, las esquinas o la densidad. */
  look?: Partial<NativeTheme>;
}

/** El alto del hueco de una pieza que todavía no se ha medido. */
const UNKNOWN_HEIGHT = 240;

/**
 * La pieza real de la app, viva dentro de la ficha: el mismo código de `apps/mobile`, compilado para la web.
 * Toma el tema de la doc y mide lo que mide la pieza; lo que se abre al tocarla sale por encima. Al cambiar de
 * `id`, el mismo marco pasa a la otra sin volver a cargar: no le pongas un `key` que cambie con la pieza.
 */
export function NativePiece({ id, name, look }: NativePieceProps) {
  const [first] = React.useState(id);
  const known = knownSize(id)?.height ?? UNKNOWN_HEIGHT;
  const native = useNativeFrame({ height: known }, look);
  const { ready, size, send } = native;
  const asked = React.useRef(first);
  React.useEffect(() => {
    if (!ready || asked.current === id) return;
    asked.current = id;
    send({ type: "vaho:pieza", piece: id });
  }, [ready, id, send]);
  return (
    <NativeFrame
      native={native}
      piece={id}
      src={nativePreviewUrl(first)}
      title={`${name} en la app`}
      height={frameHeight(native.painted && size.piece === id ? size.height : known)}
      className="native-holder w-full max-w-[390px]"
      skeletonClassName="rounded-2xl"
    />
  );
}
