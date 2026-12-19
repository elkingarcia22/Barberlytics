import type { CursorStroke } from "@/themes";

/**
 * Los 36 punteros de CSS, dibujados para poder enseñarlos. Son una guía: en pantalla cada equipo
 * pinta los suyos (los de macOS y Windows no son iguales) y en un celular no hay ninguno.
 */
export interface CursorArt {
  strokes: readonly CursorStroke[];
  rotate?: number;
}

const ink = (d: string, width?: number): CursorStroke => ({ d, width, paint: "ink" });
const accent = (d: string, width?: number): CursorStroke => ({ d, width, paint: "accent" });
/** Una figura clara con borde de tinta: las manos y la cruz de celda. */
const outlined = (d: string): CursorStroke[] => [{ d, paint: "paper" }, ink(d, 1.8)];
const circle = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

const ARROW = ink("M9 4V24.4L13.8 20L17.2 27.6L20.6 26L17.2 18.8L23.6 18.4Z");
/** La flecha chica, con sitio abajo a la derecha para decir algo más. */
const SMALL_ARROW = ink("M4 3V18.4L7.8 15L10.4 20.8L13.2 19.6L10.6 14L15.6 13.6Z");

const POINTING_HAND = "M10.4 17V5.8a2.2 2.2 0 0 1 4.4 0V12.6a2.1 2.1 0 0 1 4.1 .5a2.1 2.1 0 0 1 4 .8a2 2 0 0 1 3.7 1V20c0 5-3 8.6-8 8.6H17c-3.2 0-5-1.2-6.8-3.7L6 19.2c-1.6-2.3 1.2-4.4 2.9-2.9Z";
const OPEN_HAND = "M9 17V9a2 2 0 0 1 4 0V5.8a2 2 0 0 1 4 0V6.4a2 2 0 0 1 4 .6V9.6a2 2 0 0 1 4 .4V20c0 5-3 8.6-7.8 8.6h-1c-3 0-5-1.2-6.6-3.5L5.4 19.4c-1.5-2.3 1.2-4.2 2.8-2.4Z";
const FIST = "M9 17V13.8a2 2 0 0 1 4-.7a2 2 0 0 1 4-.3a2 2 0 0 1 4 .4a2 2 0 0 1 4 1V20c0 5-3 8.6-7.8 8.6h-1.4c-3 0-4.8-1.2-6-3.3l-1.5-2.8C6.8 19.8 7 17.4 9 17Z";
const PLUS = "M13 5H19V13H27V19H19V27H13V19H5V13H13Z";

const IBEAM: readonly CursorStroke[] = [ink("M16 6.6V25.4M12 4.6C14.2 4.6 16 5.2 16 7C16 5.2 17.8 4.6 20 4.6M12 27.4C14.2 27.4 16 26.8 16 25C16 26.8 17.8 27.4 20 27.4", 2)];
const DOUBLE_ARROW: readonly CursorStroke[] = [ink("M5 16H27M10 11L5 16L10 21M22 11L27 16L22 21", 2.6)];
const SINGLE_ARROW: readonly CursorStroke[] = [ink("M16 26V6M10.4 11.6L16 6L21.6 11.6", 2.6)];
const SPLITTER: readonly CursorStroke[] = [accent("M16 6V26", 2.6), ink("M11.5 16H4.5M8 12.5L4.5 16L8 19.5M20.5 16H27.5M24 12.5L27.5 16L24 19.5", 2.4)];
const CROSS_ARROWS = "M16 4.5V27.5M4.5 16H27.5M12.5 8L16 4.5L19.5 8M12.5 24L16 27.5L19.5 24M8 12.5L4.5 16L8 19.5M24 12.5L27.5 16L24 19.5";
const HOURGLASS = "M10 5H22M10 27H22M11.5 5V9C11.5 12 16 14 16 16C16 18 11.5 20 11.5 23V27M20.5 5V9C20.5 12 16 14 16 16C16 18 20.5 20 20.5 23V27";
const LENS: readonly CursorStroke[] = [ink("M20 20L27 27", 3.6), { d: circle(13.5, 13.5, 8.5), paint: "paper" }, ink(circle(13.5, 13.5, 8.5), 2.4)];
const BADGE = circle(23, 23, 5.6);

export const NATIVE_CURSOR_ART = {
  auto: { strokes: [SMALL_ARROW, accent("M23 15V27M20.5 14C22 14 23 14.5 23 15.5C23 14.5 24 14 25.5 14M20.5 28C22 28 23 27.5 23 26.5C23 27.5 24 28 25.5 28", 1.8)] },
  default: { strokes: [ARROW] },
  none: { strokes: [{ d: "M6 10V6H10M14.5 6H17.5M22 6H26V10M26 14.5V17.5M26 22V26H22M17.5 26H14.5M10 26H6V22M6 17.5V14.5", width: 1.8, paint: "ink" }] },
  "context-menu": { strokes: [SMALL_ARROW, ...outlined("M17 15H28V28.5H17Z"), accent("M19.8 18.8H25.2M19.8 21.8H25.2M19.8 24.8H25.2", 1.5)] },
  help: { strokes: [SMALL_ARROW, accent("M19.8 18.2C19.8 13.8 26.6 14.2 26.2 18.2C26 20.6 23 20.8 23 23.6M23 27.8V27.9", 2.4)] },
  pointer: { strokes: [...outlined(POINTING_HAND), ink("M14.8 12.6V17M18.9 13.1V17M22.9 13.9V17.2", 1.5)] },
  progress: { strokes: [SMALL_ARROW, { d: BADGE, paint: "paper" }, ink("M23 17.4A5.6 5.6 0 1 0 28.6 23", 2.4), accent("M28.6 23A5.6 5.6 0 0 0 23 17.4", 2.4)] },
  wait: { strokes: [{ d: "M11 5H21V9L16 15L11 9ZM16 17L21 23V27H11V23Z", paint: "paper" }, ink(HOURGLASS, 2.2), accent("M13.6 24.8H18.4", 2.4)] },
  cell: { strokes: outlined(PLUS) },
  crosshair: { strokes: [ink("M16 5V27M5 16H27", 2)] },
  text: { strokes: IBEAM },
  "vertical-text": { strokes: IBEAM, rotate: 90 },
  alias: { strokes: [SMALL_ARROW, accent("M18 27.5C17.5 21.5 20 19.5 26.5 19.5M23 16L26.5 19.5L23 23", 2.4)] },
  copy: { strokes: [SMALL_ARROW, accent(BADGE), { d: "M23 20V26M20 23H26", width: 1.8, paint: "paper" }] },
  move: { strokes: [ink(CROSS_ARROWS, 2.4)] },
  "no-drop": { strokes: [...outlined(FIST), ink("M13 13.1V16.5M17 12.8V16.5M21 13.2V16.5", 1.5), { d: BADGE, paint: "paper" }, accent(`${BADGE}M19.2 19.2L26.8 26.8`, 2.2)] },
  "not-allowed": { strokes: [{ d: circle(16, 16, 10), paint: "paper" }, ink(`${circle(16, 16, 10)}M9 9L23 23`, 3)] },
  grab: { strokes: [...outlined(OPEN_HAND), ink("M13 9V15.5M17 6.4V15M21 9.6V15.5", 1.5)] },
  grabbing: { strokes: [...outlined(FIST), ink("M13 13.1V16.5M17 12.8V16.5M21 13.2V16.5", 1.5)] },
  "all-scroll": { strokes: [ink("M12.5 8L16 4.5L19.5 8M12.5 24L16 27.5L19.5 24M8 12.5L4.5 16L8 19.5M24 12.5L27.5 16L24 19.5", 2.4), accent(circle(16, 16, 2.2))] },
  "col-resize": { strokes: SPLITTER },
  "row-resize": { strokes: SPLITTER, rotate: 90 },
  "ew-resize": { strokes: DOUBLE_ARROW },
  "ns-resize": { strokes: DOUBLE_ARROW, rotate: 90 },
  "nwse-resize": { strokes: DOUBLE_ARROW, rotate: 45 },
  "nesw-resize": { strokes: DOUBLE_ARROW, rotate: -45 },
  "n-resize": { strokes: SINGLE_ARROW },
  "ne-resize": { strokes: SINGLE_ARROW, rotate: 45 },
  "e-resize": { strokes: SINGLE_ARROW, rotate: 90 },
  "se-resize": { strokes: SINGLE_ARROW, rotate: 135 },
  "s-resize": { strokes: SINGLE_ARROW, rotate: 180 },
  "sw-resize": { strokes: SINGLE_ARROW, rotate: -135 },
  "w-resize": { strokes: SINGLE_ARROW, rotate: -90 },
  "nw-resize": { strokes: SINGLE_ARROW, rotate: -45 },
  "zoom-in": { strokes: [...LENS, accent("M13.5 9.8V17.2M9.8 13.5H17.2", 2.2)] },
  "zoom-out": { strokes: [...LENS, accent("M9.8 13.5H17.2", 2.2)] },
} satisfies Record<string, CursorArt>;

export type NativeCursorId = keyof typeof NATIVE_CURSOR_ART;
export const NATIVE_CURSOR_IDS = Object.keys(NATIVE_CURSOR_ART) as NativeCursorId[];
