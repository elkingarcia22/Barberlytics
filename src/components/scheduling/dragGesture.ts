/** Lo que comparten los arrastres de la agenda: el de una tarjeta y el de algo que llega de fuera (la lista de espera). */

/** Cuánto hay que dejar pulsado con el dedo para tomar una tarjeta. */
export const TOUCH_HOLD_MS = 350;
/** Cuánto puede temblar el dedo mientras tanto. */
export const TOUCH_SLOP_PX = 10;
/** La franja del borde donde la rejilla se desplaza sola, y lo más que avanza por cuadro. */
export const GRID_EDGE_PX = 56;
const EDGE_SPEED_PX = 14;

/** El lápiz arrastra como el ratón; el dedo, dejando pulsado. */
export const isTouch = (pointerType: string): boolean => pointerType === "touch";

/** Cuánto desplazar según lo cerca que esté el puntero de un borde: más cerca, más rápido; lejos, nada. */
export function edgeStep(position: number, from: number, to: number): number {
  // En una rejilla más baja que las dos franjas no hay centro donde quedarse quieto.
  const edge = Math.min(GRID_EDGE_PX, (to - from) / 4);
  if (edge <= 0) return 0;
  const speed = (depth: number) => Math.ceil(Math.min(1, depth / edge) * EDGE_SPEED_PX);
  if (position < from + edge) return -speed(from + edge - position);
  if (position > to - edge) return speed(position - (to - edge));
  return 0;
}
