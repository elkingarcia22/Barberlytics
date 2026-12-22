import { hslToHex } from "@/themes/color";

/**
 * La paleta categórica de la agenda en números, para quien no puede leer `schedule.css` (la app).
 * La prueba comprueba que son los mismos matices que las clases `.schedule-color-N`.
 */
export const SCHEDULE_HUES: readonly { h: number; s: number; l: number }[] = [
  { h: 217, s: 85, l: 56 },
  { h: 152, s: 60, l: 40 },
  { h: 32, s: 92, l: 52 },
  { h: 280, s: 62, l: 58 },
  { h: 188, s: 78, l: 42 },
  { h: 338, s: 78, l: 58 },
  { h: 48, s: 90, l: 48 },
  { h: 244, s: 70, l: 64 },
  { h: 96, s: 52, l: 42 },
  { h: 14, s: 82, l: 56 },
  { h: 168, s: 64, l: 38 },
  { h: 304, s: 52, l: 54 },
];

/** El color de un índice cualquiera (da la vuelta al pasar de 12); `chroma` es el `--schedule-chroma` del tema. */
export function scheduleColorHex(index: number, chroma = 1): string {
  const count = SCHEDULE_HUES.length;
  const { h, s, l } = SCHEDULE_HUES[(((Math.trunc(index) - 1) % count) + count) % count];
  return hslToHex({ h, s: s * chroma, l });
}
