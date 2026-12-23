import * as React from "react";

import { NativeFrame } from "./NativeFrame";
import { frameHeight, knownSize, nativePreviewUrl, SCREEN_HEIGHT } from "./nativePreview";
import { PHONE_WIDTH } from "./useLiftedFrame";
import { useNativeFrame } from "./useNativeFrame";

interface NativeSampleProps {
  /** La demo de la app (`nativeDemoId`). */
  piece: string;
  /** Una de sus muestras («tipos.default»). Sin ella, la pieza entera. */
  scene?: string;
  title: string;
}

/**
 * Una pieza o una de sus muestras, a su tamaño, en un marco que no se vuelve a cargar aunque cambien las dos.
 * Una pantalla entera se ve como un teléfono. Quien la contiene la encoge si no cabe (`FitToBox`).
 */
export function NativeSample({ piece, scene, title }: NativeSampleProps) {
  const [first] = React.useState({ piece, scene });
  const key = scene ? `${piece}/${scene}` : piece;
  const known = knownSize(piece, scene) ?? { height: SCREEN_HEIGHT };
  const native = useNativeFrame(known);
  const { ready, painted, size, send } = native;
  const asked = React.useRef(key);
  React.useEffect(() => {
    if (!ready || asked.current === key) return;
    asked.current = key;
    send({ type: "vaho:pieza", piece, scene });
  }, [ready, key, piece, scene, send]);
  const { width, height } = painted && (size.sample ?? size.piece) === key ? size : known;
  return (
    <NativeFrame
      native={native}
      piece={key}
      src={nativePreviewUrl(first.piece, first.scene)}
      title={title}
      width={width ?? PHONE_WIDTH}
      // Una pantalla no tiene alto propio: el del teléfono lo pone el marco.
      height={size.fullScreen ? SCREEN_HEIGHT : Math.min(frameHeight(height), scene ? Infinity : SCREEN_HEIGHT * 2)}
      asPhone
      className="shrink-0"
      skeletonClassName="rounded-2xl"
    />
  );
}
