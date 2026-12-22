import { router, usePathname } from "expo-router";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";

import { BACKDROP_ID, FLOATING_ID, isEmbedded, listenToDocs, tellDocs } from "./embed";

/** Une la app con la ficha de la doc: toma su tema y avisa cuando se abre algo encima de la pieza. */
// La hoja de acciones no lleva `aria-modal` en la web: se reconoce por su fondo.
const OPEN_LAYER = `[data-testid="${BACKDROP_ID}"], [aria-modal="true"], [role="dialog"], [role="alertdialog"], [role="menu"]`;
const byTestId = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);

function Bridge() {
  const { theme, setSettings } = useVahoTheme();
  const pathname = usePathname();
  const away = !pathname.startsWith("/piezas/");

  const awayRef = React.useRef(away);
  React.useEffect(() => {
    awayRef.current = away;
  }, [away]);

  React.useEffect(() => {
    const onClose = () => {
      const backdrop = byTestId(BACKDROP_ID);
      if (backdrop) backdrop.click();
      else if (awayRef.current && router.canGoBack()) router.back();
      // El Modal de React Native para web escucha Escape al soltar la tecla.
      else document.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape", bubbles: true }));
    };
    const stop = listenToDocs({ onTheme: setSettings, onScene: (escena) => router.setParams({ escena }), onClose });
    tellDocs({ type: "vaho:lista" });
    return stop;
  }, [setSettings]);

  // El marco solo es transparente si su esquema de color es el de la página que lo contiene.
  React.useEffect(() => {
    document.documentElement.style.colorScheme = theme.mode;
  }, [theme.mode]);

  React.useEffect(() => {
    const check = () => tellDocs({ type: "vaho:abierto", open: away || document.querySelector(OPEN_LAYER) !== null, floating: !away && byTestId(FLOATING_ID) !== null });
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
