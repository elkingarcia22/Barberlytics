import * as React from "react";

import { NativeFrame } from "./NativeFrame";
import { knownSize, nativePreviewUrl } from "./nativePreview";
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
  const [known] = React.useState(() => knownSize(piece, scene) ?? { height: 64, width: hug ? 120 : SCENE_WIDTH });
  const native = useNativeFrame(known);
  const { frame, ready, painted, size, theme, send } = native;
  // La primera ya va en la dirección: repetirla cerraría lo que esa muestra abre al nacer.
  const asked = React.useRef(first);
  React.useEffect(() => {
    if (!ready || asked.current === scene) return;
    asked.current = scene;
    send({ type: "vaho:escena", scene });
  }, [ready, scene, send]);

  React.useImperativeHandle(frameRef, () => frame.current as HTMLIFrameElement, [frame]);
  React.useEffect(() => {
    if (painted) onSettle?.();
  }, [painted, size, theme, onSettle]);

  // Mientras carga, el hueco es el que ya se sabe: así no se encoge y vuelve a crecer.
  const { width, height } = painted ? size : known;
  return (
    <NativeFrame
      native={native}
      src={nativePreviewUrl(piece, first)}
      title={title}
      width={width ?? SCENE_WIDTH}
      height={height}
      className="shrink-0"
      skeletonClassName="rounded-xl"
      pieceHeight={height - SCENE_EDGE * 2}
    />
  );
}
