import * as React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { frameHeight, nativePreviewUrl } from "./nativePreview";
import { useNativeFrame } from "./useNativeFrame";

/** El ancho de un teléfono, y el útil: el mismo de `SceneStage` en la app. */
const PHONE_WIDTH = 390;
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
  const { frame, ready, size, theme, send } = useNativeFrame({ height: 64, width: hug ? 120 : SCENE_WIDTH });
  React.useEffect(() => {
    if (ready) send({ type: "vaho:escena", scene });
  }, [ready, scene, send]);

  React.useImperativeHandle(frameRef, () => frame.current as HTMLIFrameElement, [frame]);
  React.useEffect(() => {
    if (ready) onSettle?.();
  }, [ready, size, theme, onSettle]);

  const isScreen = size.fullScreen || size.open;
  const width = isScreen ? PHONE_WIDTH : (size.width ?? SCENE_WIDTH);
  return (
    <div className="relative shrink-0" style={{ width }} data-piece-height={size.height - SCENE_EDGE * 2} aria-busy={!ready}>
      {!ready && <Skeleton className="absolute inset-0 rounded-xl" />}
      <iframe
        ref={frame}
        src={nativePreviewUrl(piece, first)}
        title={title}
        loading="lazy"
        style={{ width, height: isScreen ? frameHeight(size) : size.height, colorScheme: theme.mode }}
        className={cn("block border-0 bg-transparent transition-opacity duration-300 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0", isScreen && "rounded-2xl bg-background")}
      />
    </div>
  );
}
