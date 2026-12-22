import { router, usePathname } from "expo-router";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";

import { isEmbedded, listenToDocs, tellDocs } from "./embed";

/** Une la app con la ficha de la doc: toma su tema y avisa cuando se abre algo encima de la pieza. */
function Bridge() {
  const { theme, setSettings } = useVahoTheme();
  const pathname = usePathname();
  const away = !pathname.startsWith("/piezas/");

  React.useEffect(() => {
    const stop = listenToDocs({ onTheme: setSettings, onScene: (escena) => router.setParams({ escena }) });
    tellDocs({ type: "vaho:lista" });
    return stop;
  }, [setSettings]);

  // El marco solo es transparente si su esquema de color es el de la página que lo contiene.
  React.useEffect(() => {
    document.documentElement.style.colorScheme = theme.mode;
  }, [theme.mode]);

  React.useEffect(() => {
    const check = () => tellDocs({ type: "vaho:abierto", open: away || document.querySelector('[aria-modal="true"], [role="dialog"], [role="alertdialog"], [role="menu"]') !== null });
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [away]);

  return null;
}

export function EmbedBridge() {
  return isEmbedded ? <Bridge /> : null;
}
