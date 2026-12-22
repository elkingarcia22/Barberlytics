import * as React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { SCREEN_HEIGHT } from "./nativePreview";
import { PHONE_WIDTH, useLiftedFrame } from "./useLiftedFrame";
import type { useNativeFrame } from "./useNativeFrame";

interface NativeFrameProps {
  native: ReturnType<typeof useNativeFrame>;
  src: string;
  title: string;
  /** El ancho en su sitio; sin él, todo el de quien lo contiene. */
  width?: number;
  /** El alto en su sitio, sin nada abierto. */
  height: number;
  className?: string;
  /** El radio del hueco mientras carga. */
  skeletonClassName?: string;
  pieceHeight?: number;
}

/**
 * El marco con la app dentro. Lo que se abre al tocar la pieza sale por encima de la ficha, en el mismo punto:
 * el hueco conserva su alto y nada se corre. Tocar fuera lo cierra.
 */
export function NativeFrame({ native, src, title, width, height, className, skeletonClassName, pieceHeight }: NativeFrameProps) {
  const { frame, ready, size, theme, send } = native;
  const holder = React.useRef<HTMLDivElement>(null);
  const lifted = useLiftedFrame({ frame, holder, size, send });
  // Lo que nace abierto o a pantalla completa ocupa en la página el alto de un teléfono.
  const isScreen = size.fullScreen || (size.open && !size.lifted);
  const ownWidth = isScreen && width !== undefined ? PHONE_WIDTH : width;
  const ownHeight = isScreen ? SCREEN_HEIGHT : height;
  return (
    <div ref={holder} className={cn("relative", className)} style={{ width: ownWidth, height: ownHeight }} data-piece-height={pieceHeight} aria-busy={!ready}>
      {!ready && <Skeleton className={cn("absolute inset-0", skeletonClassName)} />}
      <iframe
        ref={frame}
        src={src}
        title={title}
        loading="lazy"
        // El esquema de color es el del marco: así su fondo queda transparente y se ve el de la ficha.
        style={{ width: ownWidth, height: ownHeight, colorScheme: theme.mode, ...lifted }}
        className={cn(
          "block border-0 bg-transparent transition-opacity duration-300 motion-reduce:transition-none",
          ownWidth === undefined && "w-full",
          ready ? "opacity-100" : "opacity-0",
          (isScreen || (size.lifted && !size.floating)) && "rounded-2xl bg-background",
          size.lifted && !size.floating && "shadow-2xl ring-1 ring-border"
        )}
      />
    </div>
  );
}
