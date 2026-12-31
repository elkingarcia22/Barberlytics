import { router, usePathname } from "expo-router";
import * as React from "react";

import { isEmbedded } from "~/embed/embed";
import { toast } from "~/vaho/feedback/toast";

/** Lo que tarda en irse una pantalla. Si la salida se frenó (había cambios sin guardar), pasado esto se puede volver a pedir. */
const LEAVE_MS = 600;
let leftAt = -Infinity;

/** La pantalla ya cambió: el siguiente «atrás» es de la nueva. */
export function backSettled(): void {
  leftAt = -Infinity;
}

/** Va una vez, en la raíz. */
export function useBackSettled(): void {
  const pathname = usePathname();
  React.useEffect(backSettled, [pathname]);
}

/**
 * Vuelve atrás. Dos toques seguidos cuentan como uno: el segundo llegaba antes de que la pantalla se fuera y cerraba
 * también la de detrás. Si se llegó por un enlace o un aviso no hay a dónde volver: va al inicio de quien entró. En una
 * muestra de la doc se queda y lo dice.
 */
export function goBack(): void {
  const now = Date.now();
  if (now - leftAt < LEAVE_MS) return;
  leftAt = now;
  if (router.canGoBack()) router.back();
  else if (isEmbedded) toast("Vuelve a la pantalla anterior");
  else router.replace("/");
}
