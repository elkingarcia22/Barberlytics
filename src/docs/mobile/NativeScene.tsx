import * as React from "react";

import { NativeFrame } from "./NativeFrame";
import { nativePreviewUrl } from "./nativePreview";
import { useNativeFrame } from "./useNativeFrame";

/** El ancho útil de un teléfono: el mismo de `SceneStage` en la app. */
const SCENE_WIDTH = 351;
/** El aire que la app deja alrededor de la pieza, por lado: lo que no cuenta al medirla. */
const SCENE_EDGE = 4;

interface NativeSceneProps {
  /** La pieza de la app (`nativeDemoId`). */
  piece: string;
  /** «tipos.cifra». Al cambiar, el mismo marco pasa a la otra: no se vuelve a cargar. */
  scene: string;
  title: string;
  /** Mide lo que mide su contenido. */
  hug?: boolean;
  /** Para mirar dentro de la pieza (la anatomía busca sus partes). */
  frameRef?: React.RefObject<HTMLIFrameElement | null>;
  /** Avisa cuando la pieza ya está pintada, y cada vez que cambia de tamaño o de tema. */
  onSettle?: () => void;
}

/**
 * Una sola muestra de la app —un tipo, un caso, un estado— a su tamaño, para las tarjetas de la ficha.
 * Quien la contiene la encoge si no cabe (`FitToBox`), igual que a las de la web.
 */
export function NativeScene({ piece, scene, title, hug = false, frameRef, onSettle }: NativeSceneProps) {
  const [first] = React.useState(scene);
  const native = useNativeFrame({ height: 64, width: hug ? 120 : SCENE_WIDTH });
  const { frame, ready, size, theme, send } = native;
  React.useEffect(() => {
    if (ready) send({ type: "vaho:escena", scene });
  }, [ready, scene, send]);

  React.useImperativeHandle(frameRef, () => frame.current as HTMLIFrameElement, [frame]);
  React.useEffect(() => {
    if (ready) onSettle?.();
  }, [ready, size, theme, onSettle]);

  return (
    <NativeFrame
      native={native}
      src={nativePreviewUrl(piece, first)}
      title={title}
      width={size.width ?? SCENE_WIDTH}
      height={size.height}
      className="shrink-0"
      skeletonClassName="rounded-xl"
      pieceHeight={size.height - SCENE_EDGE * 2}
    />
  );
}
