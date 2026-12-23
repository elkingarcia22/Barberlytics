import { router } from "expo-router";

import { EXIT_MS, tellDocs } from "./embed";

/** Si al cumplirse el tiempo la pantalla sigue ahí (tenía cambios sin guardar), la doc la vuelve a enseñar. */
const STAY_MS = 80;
/** El «Atrás» de la cabecera que pinta la pila en la web. */
const HEADER_BACK = '[aria-label$="back"], [aria-label^="Go back"]';

/** Las pantallas abiertas sobre la pieza, en orden. */
let trail: readonly string[] = [];
let isBusy = false;

export function followTrail(pathname: string, isAway: boolean): void {
  if (!isAway) trail = [];
  else trail = trail.at(-2) === pathname ? trail.slice(0, -1) : trail.at(-1) === pathname ? trail : [...trail, pathname];
}

/** El de Expo: se guarda al montar, porque antes del primer render todavía no existe. */
let goBack: typeof router.back = () => undefined;

/** Vuelve atrás sin despedida: al pasar a otra pieza con algo abierto. */
export const backAtOnce = () => goBack();

/**
 * Dentro de la ficha, una pantalla no desaparece de golpe: avisa, la doc la despide y entonces se va. De una
 * pantalla a otra no hay nada que despedir.
 */
function backWithSendOff() {
  if (isBusy) return;
  if (trail.length !== 1) return goBack();
  isBusy = true;
  tellDocs({ type: "vaho:sale" });
  window.setTimeout(() => {
    isBusy = false;
    goBack();
    window.setTimeout(() => {
      if (trail.length > 0) tellDocs({ type: "vaho:abierto", open: true, floating: false, screen: true });
    }, STAY_MS);
  }, EXIT_MS);
}

/** Todo lo que cierra una pantalla pasa por aquí: `router.back()` y la flecha de la cabecera. */
export function animateExits(): () => void {
  const original = router.back;
  goBack = original;
  router.back = backWithSendOff;
  const onClick = (event: MouseEvent) => {
    if (trail.length !== 1 || !(event.target instanceof Element) || !event.target.closest(HEADER_BACK)) return;
    event.preventDefault();
    event.stopPropagation();
    backWithSendOff();
  };
  document.addEventListener("click", onClick, { capture: true });
  return () => {
    router.back = original;
    document.removeEventListener("click", onClick, { capture: true });
  };
}
