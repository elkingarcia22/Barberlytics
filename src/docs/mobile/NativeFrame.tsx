import * as React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { useFrameTurn } from "./frameQueue";
import "./nativeFrame.css";
import { screenHeight } from "./nativePreview";
import { PHONE_WIDTH, useLiftedFrame } from "./useLiftedFrame";
import type { useNativeFrame } from "./useNativeFrame";

interface NativeFrameProps {
  native: ReturnType<typeof useNativeFrame>;
  src: string;
  title: string;
  /** La pieza (o la muestra, «pieza/escena») que se pide: hasta que la app la tenga pintada, se ve su hueco. */
  piece?: string;
  /** El ancho en su sitio; sin él, todo el de quien lo contiene. */
  width?: number;
  /** El alto en su sitio, sin nada abierto. */
  height: number;
  className?: string;
  /** El radio del hueco mientras carga. */
  skeletonClassName?: string;
  pieceHeight?: number;
  /** Una pantalla entera se queda en el alto de un teléfono, aunque su contenido siga. */
  asPhone?: boolean;
}

/**
 * El marco con la app dentro. Nace a la medida de la pieza y aparece cuando ya está pintada. Lo que se abre al
 * tocarla sale por encima de la ficha: el hueco conserva su alto y nada se corre. Tocar fuera lo cierra.
 */
export function NativeFrame({ native, src, title, piece, width, height, className, skeletonClassName, pieceHeight, asPhone = false }: NativeFrameProps) {
  const { frame, painted, size, theme, send } = native;
  const holder = React.useRef<HTMLDivElement>(null);
  const { kind, style } = useLiftedFrame({ frame, holder, size, send });
  const isThere = piece === undefined || (size.sample ?? size.piece) === piece;
  const isShown = painted && isThere;
  const isMyTurn = useFrameTurn(holder, isShown);
  // Lo que nace abierto o a pantalla completa ocupa en la página un teléfono, o más si no cabe.
  const isScreen = isShown && (size.fullScreen || (size.open && !size.lifted && !kind));
  const ownWidth = isScreen && width !== undefined ? PHONE_WIDTH : width;
  const ownHeight = isScreen ? screenHeight(asPhone ? 0 : size.content) : height;
  const isPhone = kind === "layer" || kind === "screen";
  return (
    <div ref={holder} className={cn("relative", className)} style={{ width: ownWidth, height: ownHeight }} data-piece-height={pieceHeight} aria-busy={!isShown}>
      {/* La capa y no el `Skeleton` es la que se apaga: su brillo anima su propia opacidad. */}
      <div aria-hidden className={cn("absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none", isShown && "opacity-0")}>
        <Skeleton className={cn("size-full", skeletonClassName, isShown && "animate-none")} />
      </div>
      <iframe
        ref={frame}
        src={isMyTurn ? src : undefined}
        title={title}
        data-lift={kind ?? undefined}
        // El esquema de color es el del marco: así su fondo queda transparente y se ve el de la ficha.
        style={{ width: ownWidth, height: ownHeight, colorScheme: theme.mode, ...style }}
        className={cn(
          "native-frame relative block border-0 bg-transparent transition-opacity duration-300 motion-reduce:transition-none",
          ownWidth === undefined && "w-full",
          isShown ? "opacity-100" : "opacity-0",
          (isScreen || isPhone) && "rounded-[28px] bg-background",
          isPhone && "shadow-2xl ring-1 ring-border-strong"
        )}
      />
    </div>
  );
}
