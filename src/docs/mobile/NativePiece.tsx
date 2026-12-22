import * as React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useTheme } from "@/themes";

import { frameHeight, nativePreviewUrl, readNativeMessage, type NativeTheme } from "./nativePreview";

interface NativePieceProps {
  /** La demo de la app (`nativeDemoId`). */
  id: string;
  name: string;
  /** Lo que se cambia respecto al tema de la doc: el modo, las esquinas o la densidad. */
  look?: Partial<NativeTheme>;
}

/**
 * La pieza real de la app, viva dentro de la ficha: el mismo código de `apps/mobile`, compilado para la web.
 * Toma el tema de la doc y el alto que pide la pieza; si abre una hoja o una alerta, crece para que quepa.
 */
export function NativePiece({ id, name, look }: NativePieceProps) {
  const { preset, resolvedMode, radius, density } = useTheme();
  const frame = React.useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = React.useState(false);
  const [size, setSize] = React.useState({ height: 240, fullScreen: false, open: false });

  React.useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const message = readNativeMessage(event.data);
      if (message?.type === "vaho:lista") setReady(true);
      if (message?.type === "vaho:alto") setSize((prev) => ({ ...prev, height: message.height, fullScreen: message.fullScreen }));
      if (message?.type === "vaho:abierto") setSize((prev) => (prev.open === message.open ? prev : { ...prev, open: message.open }));
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  const theme = React.useMemo<NativeTheme>(() => ({ preset, mode: resolvedMode, radius, density, ...look }), [preset, resolvedMode, radius, density, look]);
  React.useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "vaho:tema", theme }, window.location.origin);
  }, [ready, theme]);

  return (
    <div className="relative w-full max-w-[390px]" aria-busy={!ready}>
      {!ready && <Skeleton className="absolute inset-0 rounded-2xl" />}
      <iframe
        ref={frame}
        src={nativePreviewUrl(id)}
        title={`${name} en la app`}
        loading="lazy"
        // El esquema de color es el del marco: así su fondo queda transparente y se ve el de la ficha.
        style={{ height: frameHeight(size), colorScheme: theme.mode }}
        className={cn("block w-full border-0 bg-transparent transition-opacity duration-300 motion-reduce:transition-none", ready ? "opacity-100" : "opacity-0", (size.fullScreen || size.open) && "rounded-2xl bg-background")}
      />
    </div>
  );
}
