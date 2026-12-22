import * as React from "react";

import { useChat } from "./chatContext";

/** Lo que se está leyendo en toda la app: leer otro mensaje calla el anterior. */
let hushCurrent: (() => void) | null = null;

/** Leer un texto en voz alta, y callarlo. Se calla solo al salir de la pantalla. */
export function useReadAloud(): { reading: boolean; toggle: (text: string) => void } {
  const { voice, lang } = useChat();
  const [reading, setReading] = React.useState(false);
  const hush = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => hush.current?.(), []);

  const toggle = (text: string) => {
    if (hush.current) return hush.current();
    hushCurrent?.();
    const release = () => {
      if (hushCurrent === mine) hushCurrent = null;
      hush.current = null;
      setReading(false);
    };
    const stop = voice.speak(text, lang, release);
    const mine = () => {
      stop();
      release();
    };
    hush.current = mine;
    hushCurrent = mine;
    setReading(true);
  };
  return { reading, toggle };
}
