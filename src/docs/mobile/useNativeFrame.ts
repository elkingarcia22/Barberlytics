import * as React from "react";

import { useTheme } from "@/themes";

import { readNativeMessage, type NativeTheme } from "./nativePreview";

export interface NativeFrameSize {
  height: number;
  width?: number;
  fullScreen: boolean;
  open: boolean;
  /** Lo abrió quien mira, tocando la pieza: el marco sale por encima y la página no se mueve. */
  lifted: boolean;
  /** Lo abierto es un globo suelto (el calendario), no una hoja: alrededor se sigue viendo la ficha. */
  floating: boolean;
}

/** Une un marco con la app que lleva dentro: le manda el tema de la doc y guarda cuánto pide medir. */
export function useNativeFrame(initial: Pick<NativeFrameSize, "height" | "width">, look?: Partial<NativeTheme>) {
  const { preset, resolvedMode, radius, density } = useTheme();
  const frame = React.useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = React.useState(false);
  const [size, setSize] = React.useState<NativeFrameSize>({ ...initial, fullScreen: false, open: false, lifted: false, floating: false });

  React.useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const message = readNativeMessage(event.data);
      if (message?.type === "vaho:lista") setReady(true);
      if (message?.type === "vaho:alto") setSize((prev) => ({ ...prev, height: message.height, width: message.width, fullScreen: message.fullScreen }));
      if (message?.type === "vaho:abierto") {
        // Una muestra que ya nace abierta (la anatomía de una hoja) se queda en su sitio: solo flota lo que se toca.
        const isTouched = document.activeElement === frame.current;
        setSize((prev) => (prev.open === message.open && prev.floating === message.floating ? prev : { ...prev, open: message.open, floating: message.floating, lifted: message.open && !prev.fullScreen && (prev.lifted || isTouched) }));
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  const theme = React.useMemo<NativeTheme>(() => ({ preset, mode: resolvedMode, radius, density, ...look }), [preset, resolvedMode, radius, density, look]);
  const send = React.useCallback((message: unknown) => frame.current?.contentWindow?.postMessage(message, window.location.origin), []);
  React.useEffect(() => {
    if (ready) send({ type: "vaho:tema", theme });
  }, [ready, theme, send]);

  return { frame, ready, size, theme, send };
}
