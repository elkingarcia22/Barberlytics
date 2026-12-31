import { router } from "expo-router";

/**
 * La búsqueda va encima de las pestañas: se cierra antes de abrir lo elegido. Si no, se montarían otras pestañas
 * encima, y «Atrás» pasaría dos veces por el mismo sitio. Abierta con un enlace no tiene nada debajo: ahí se queda, y
 * «Atrás» vuelve a ella.
 */
export function openFromSearch(open: () => void): void {
  if (router.canDismiss()) router.dismissAll();
  open();
}
