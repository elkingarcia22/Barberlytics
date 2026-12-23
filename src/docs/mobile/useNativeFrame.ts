import * as React from "react";

import { useTheme } from "@/themes";

import { readNativeMessage, SCREEN_HEIGHT, type NativeMessage, type NativeTheme } from "./nativePreview";

export interface NativeFrameSize {
  height: number;
  width?: number;
  fullScreen: boolean;
  /** Lo que pide de alto lo que se desplaza por dentro. */
  content: number;
  open: boolean;
  /** Lo abrió quien mira, tocando la pieza: el marco sale por encima y la página no se mueve. */
  lifted: boolean;
  /** Lo abierto es un globo suelto (el calendario), no una hoja: alrededor se sigue viendo la ficha. */
  floating: boolean;
  /** Lo abierto es otra pantalla, que tapa la pieza; si no, es una hoja sobre ella. */
  screen: boolean;
  /** La pantalla abierta se está yendo. */
  leaving: boolean;
  /** De qué pieza es el alto: mientras no sea la pedida, no se enseña. */
  piece?: string;
  /** Lo mismo, si es una muestra: «pieza/escena». */
  sample?: string;
}

const CLOSED = { content: SCREEN_HEIGHT, open: false, lifted: false, floating: false, screen: false, leaving: false } as const;

/** Cómo cambia lo que se sabe de la app con cada mensaje. `isTouched`: el foco está dentro del marco. */
export function nextSize(prev: NativeFrameSize, message: NativeMessage, isTouched: boolean): NativeFrameSize {
  switch (message.type) {
    case "vaho:alto":
      // Con una pantalla encima, la pieza de atrás está escondida y mide cualquier cosa.
      if (prev.open && prev.screen && message.piece === prev.piece) return prev;
      return { ...prev, ...(message.piece !== prev.piece && CLOSED), piece: message.piece, sample: message.sample, height: message.height, width: message.width, fullScreen: message.fullScreen };
    case "vaho:contenido":
      // Solo crece: con el marco ya a su medida, la app contesta lo mismo que mide.
      return message.height > prev.content ? { ...prev, content: message.height } : prev;
    case "vaho:sale":
      return { ...prev, leaving: true };
    case "vaho:abierto": {
      const { open, floating, screen } = message;
      if (prev.open === open && prev.floating === floating && prev.screen === screen && !prev.leaving) return prev;
      // Una muestra que ya nace abierta (la anatomía de una hoja) se queda en su sitio: solo flota lo que se toca.
      const lifted = open && !prev.fullScreen && (prev.lifted || isTouched);
      return { ...prev, open, floating, screen, lifted, leaving: false, content: prev.open === open && prev.screen === screen ? prev.content : SCREEN_HEIGHT };
    }
    default:
      return prev;
  }
}

/** Une un marco con la app que lleva dentro: le manda el tema de la doc y guarda cuánto pide medir. */
export function useNativeFrame(initial: Pick<NativeFrameSize, "height" | "width">, look?: Partial<NativeTheme>) {
  const { preset, resolvedMode, radius, density } = useTheme();
  const frame = React.useRef<HTMLIFrameElement>(null);
  // Cuántas veces ha arrancado la app: si vuelve a empezar, hay que decirle otra vez el tema.
  const [starts, setStarts] = React.useState(0);
  const ready = starts > 0;
  const [painted, setPainted] = React.useState(false);
  const [size, setSize] = React.useState<NativeFrameSize>({ ...initial, ...CLOSED, fullScreen: false });

  React.useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      const message = readNativeMessage(event.data);
      if (!message) return;
      if (message.type === "vaho:lista") setStarts((count) => count + 1);
      if (message.type === "vaho:pintada") setPainted(true);
      const isTouched = document.activeElement === frame.current;
      setSize((prev) => nextSize(prev, message, isTouched));
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  const theme = React.useMemo<NativeTheme>(() => ({ preset, mode: resolvedMode, radius, density, ...look }), [preset, resolvedMode, radius, density, look]);
  const send = React.useCallback((message: unknown) => frame.current?.contentWindow?.postMessage(message, window.location.origin), []);
  React.useEffect(() => {
    if (starts > 0) send({ type: "vaho:tema", theme });
  }, [starts, theme, send]);

  return { frame, ready, painted, size, theme, send };
}
