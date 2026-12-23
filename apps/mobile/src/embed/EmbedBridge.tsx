import { router, usePathname } from "expo-router";
import * as React from "react";

import { useVahoTheme } from "~/vaho/theme";

import { contentHeight } from "./contentHeight";
import { BACKDROP_ID, FLOATING_ID, isEmbedded, listenToDocs, tellDocs } from "./embed";
import { animateExits, backAtOnce, followTrail } from "./sendOff";

// La hoja de acciones no lleva `aria-modal` en la web: se reconoce por su fondo.
const OPEN_LAYER = `[data-testid="${BACKDROP_ID}"], [aria-modal="true"], [role="dialog"], [role="alertdialog"], [role="menu"]`;
const byTestId = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);

/** Un cuadro para que el tema nuevo llegue a la pantalla. */
const PAINT_MS = 32;
/** Si la doc no contesta que ya colocó el marco, la app se enseña igual. */
const PLACED_TIMEOUT_MS = 400;

/** La pieza que se está viendo: la última que pidió la doc. */
const current: Record<string, string> = {};

function restartAt(target: Record<string, string>) {
  const query = new URLSearchParams("pieza" in target ? target : { ...current, ...target });
  window.location.replace(`${window.location.pathname.split("/").slice(0, 2).join("/")}/index.html?${query}`);
}

/** Lo que se espera entre cerrar una pantalla y la siguiente, y cuántas puede haber una sobre otra. */
const STEP_MS = 30;
const MAX_SCREENS = 4;
/** Cuántas veces se mira si la hoja ya terminó de irse: algo más de lo que dura su salida. */
const MAX_SHEET_STEPS = 12;

const showApp = (isShown: boolean) => {
  const root = document.getElementById("root");
  if (root) root.style.opacity = isShown ? "" : "0";
};

/** Al pasar de la pieza a una pantalla (y al volver), la app espera sin verse a que la doc mueva el marco. */
function useHiddenUntilPlaced(away: boolean) {
  const wasAway = React.useRef(away);
  React.useLayoutEffect(() => {
    if (wasAway.current === away) return;
    wasAway.current = away;
    showApp(false);
    const timer = window.setTimeout(() => showApp(true), PLACED_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [away]);
}

/** Avisa de lo que está abierto y de cuánto mide lo que se desplaza por dentro. */
function useLayerReports(away: boolean) {
  React.useEffect(() => {
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => tellDocs({ type: "vaho:contenido", height: contentHeight() }));
    };
    const check = () => {
      tellDocs({ type: "vaho:abierto", open: away || document.querySelector(OPEN_LAYER) !== null, floating: !away && byTestId(FLOATING_ID) !== null, screen: away });
      measure();
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [away]);
}

function Bridge() {
  const { theme, setSettings } = useVahoTheme();
  const pathname = usePathname();
  const away = !pathname.startsWith("/piezas/");
  React.useLayoutEffect(() => followTrail(pathname, away), [pathname, away]);
  React.useEffect(animateExits, []);
  React.useEffect(() => {
    if (!away) current.pieza = pathname.slice("/piezas/".length);
  }, [away, pathname]);
  useHiddenUntilPlaced(away);
  useLayerReports(away);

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
    // Con una hoja abierta, el cambio le llegaría a ella: primero se vuelve a la pieza.
    const onPieceInView = (change: () => void, target: Record<string, string>, left = MAX_SCREENS) => {
      const isAway = awayRef.current;
      if (!isAway) return change();
      // Una hoja con cambios sin guardar no se deja cerrar: se empieza de nuevo en lo pedido.
      if (left === 0 || !router.canGoBack()) return restartAt(target);
      backAtOnce();
      window.setTimeout(() => onPieceInView(change, target, left - 1), STEP_MS);
    };
    // La hoja de acciones y la alerta son de la app entera, no de la pieza: hay que cerrarlas a mano.
    const withoutSheet = (next: () => void, left = MAX_SHEET_STEPS) => {
      const backdrop = byTestId(BACKDROP_ID);
      if (!backdrop || left === 0) return next();
      if (left === MAX_SHEET_STEPS) backdrop.click();
      window.setTimeout(() => withoutSheet(next, left - 1), STEP_MS);
    };
    const stop = listenToDocs({
      onTheme: (next) => {
        setSettings(next);
        window.setTimeout(() => tellDocs({ type: "vaho:pintada" }), PAINT_MS);
      },
      onScene: (escena) => withoutSheet(() => onPieceInView(() => router.setParams({ escena }), { escena })),
      onPiece: (id, escena) => {
        const scene: { escena?: string } = escena ? { escena } : {};
        withoutSheet(() => onPieceInView(() => router.replace({ pathname: "/piezas/[id]", params: { id, ...scene } }), { pieza: id, ...scene }));
      },
      onPlaced: () => showApp(true),
      onClose,
    });
    tellDocs({ type: "vaho:lista" });
    return stop;
  }, [setSettings]);

  // El marco solo es transparente si su esquema de color es el de la página que lo contiene.
  React.useEffect(() => {
    document.documentElement.style.colorScheme = theme.mode;
  }, [theme.mode]);

  return null;
}

/** Une la app con la ficha de la doc: toma su tema y avisa cuando se abre algo encima de la pieza. */
export function EmbedBridge() {
  return isEmbedded ? <Bridge /> : null;
}
