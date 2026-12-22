import { NativeFrame } from "./NativeFrame";
import { frameHeight, nativePreviewUrl, type NativeTheme } from "./nativePreview";
import { useNativeFrame } from "./useNativeFrame";

interface NativePieceProps {
  /** La demo de la app (`nativeDemoId`). */
  id: string;
  name: string;
  /** Lo que se cambia respecto al tema de la doc: el modo, las esquinas o la densidad. */
  look?: Partial<NativeTheme>;
}

/**
 * La pieza real de la app, viva dentro de la ficha: el mismo código de `apps/mobile`, compilado para la web.
 * Toma el tema de la doc y el alto que pide la pieza; lo que se abre al tocarla sale por encima.
 */
export function NativePiece({ id, name, look }: NativePieceProps) {
  const native = useNativeFrame({ height: 240 }, look);
  return <NativeFrame native={native} src={nativePreviewUrl(id)} title={`${name} en la app`} height={frameHeight(native.size.height)} className="w-full max-w-[390px]" skeletonClassName="rounded-2xl" />;
}
