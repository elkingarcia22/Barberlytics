import * as React from "react";
import { Platform } from "react-native";

import { useVahoTheme } from "~/vaho/theme";

import { isEmbedThemeMessage } from "./embed";

/** Dentro de la doc: cambia el modo y el tema cuando la página se lo dice. Solo de su mismo origen. */
export function EmbedBridge() {
  const { setSettings } = useVahoTheme();
  React.useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !isEmbedThemeMessage(event.data)) return;
      setSettings({ ...(event.data.modo ? { mode: event.data.modo } : {}), ...(event.data.tema ? { presetId: event.data.tema } : {}) });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [setSettings]);
  return null;
}
