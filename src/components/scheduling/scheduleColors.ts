import type * as React from "react";
import { hexToHsl, hslChannels, hslToHex } from "@/themes/color";
import type { ScheduleColor } from "./scheduleTypes";
import { scheduleColorClass } from "./scheduleUtils";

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

/**
 * El color en HEX: el de un índice de la paleta (da la vuelta al pasar de 12) o, si ya es un color propio, él mismo.
 * `chroma` es el `--schedule-chroma` del tema y solo escala la paleta.
 */
export function scheduleColorHex(color: ScheduleColor, chroma = 1): string {
  if (typeof color === "string") return color;
  const count = SCHEDULE_HUES.length;
  const { h, s, l } = SCHEDULE_HUES[(((Math.trunc(color) - 1) % count) + count) % count];
  return hslToHex({ h, s: s * chroma, l });
}

/** Desde esta luz un color propio cuenta como claro y se mezcla distinto (`.schedule-color-pale`). */
const PALE_FROM = 65;

/**
 * Lo que fija `--schedule-color` en un elemento: la clase de la paleta para un índice o, con un color propio
 * (`#RRGGBB`), la variable por estilo. Quien lo usa decide la opacidad.
 */
export function scheduleColorProps(color: ScheduleColor): { className: string; style?: React.CSSProperties } {
  if (typeof color === "number") return { className: scheduleColorClass(color) };
  const hsl = hexToHsl(color);
  return { className: hsl.l >= PALE_FROM ? "schedule-color-pale" : "", style: { "--schedule-color": hslChannels(hsl) } as React.CSSProperties };
}
