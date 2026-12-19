import type { ThemeTokens } from "./buildTokens";

/**
 * Los punteros de la barbería. Los de siempre (la mano, el texto, la mano que agarra, las flechas de
 * estirar) los pone el sistema operativo y no se tocan: la gente ya los lee. Estos cuatro son para
 * acciones propias del oficio que ningún puntero del sistema nombra.
 *
 * Se nombran por lo que pasa (`book`, `tidy`…), no por el dibujo, y cada uno termina en un puntero
 * del sistema: si el navegador no pinta el dibujo, sale ese. Se usan con `cursor-book`, `cursor-tidy`,
 * `cursor-seat` y `cursor-look`; el acento sigue al color del tema.
 */
export type BarberCursorId = "book" | "tidy" | "seat" | "look";

export interface CursorStroke {
  d: string;
  /** Con grosor es una línea; sin él, una figura rellena. */
  width?: number;
  paint: "ink" | "accent" | "paper";
}

interface CursorDrawing {
  /** El punto exacto que hace clic, en píxeles del dibujo. */
  hotspot: readonly [number, number];
  /** El puntero del sistema que sale si el dibujo no se puede pintar. */
  fallback: "pointer" | "zoom-in";
  rotate?: number;
  strokes: readonly CursorStroke[];
}

/** 32 px es el tamaño que todos los navegadores pintan; uno más grande puede ignorarse. */
export const CURSOR_SIZE_PX = 32;

/* Tinta oscura con contorno claro: se lee igual sobre papel, sobre gris y en modo oscuro. Van fijos
   porque el dibujo es una imagen aparte y no ve las variables de la página. */
const INK = "#16181d";
const PAPER = "#ffffff";
const HALO_PX = 3;

const circle = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

const RINGS = `${circle(21, 25, 3.4)}${circle(11, 25, 3.4)}`;
const MIRROR = "M12 3.2H20A5 5 0 0 1 25 8.2V14A5 5 0 0 1 20 19H12A5 5 0 0 1 7 14V8.2A5 5 0 0 1 12 3.2Z";
const COMB_TEETH = [5.5, 8.7, 11.9, 15.1, 18.3, 21.5, 24.7, 27.9];

export const BARBER_CURSORS: Readonly<Record<BarberCursorId, CursorDrawing>> = {
  // Tijeras: las puntas marcan el espacio que se toma de la agenda.
  book: {
    hotspot: [5, 4],
    fallback: "pointer",
    rotate: -38,
    strokes: [
      { d: "M14.2 0.5L18.3 17.2L15 18.4Z", paint: "ink" },
      { d: "M17.8 0.5L13.7 17.2L17 18.4Z", paint: "ink" },
      { d: "M16.4 16.5L19.6 21.6M15.6 16.5L12.4 21.6", width: 2.4, paint: "ink" },
      { d: RINGS, paint: "paper" },
      { d: RINGS, width: 2.4, paint: "accent" },
    ],
  },
  // Peine: pone en orden lo que se corrió.
  tidy: {
    hotspot: [7, 5],
    fallback: "pointer",
    rotate: 40,
    strokes: [
      { d: COMB_TEETH.map((x) => `M${x} 14V22.5`).join(""), width: 1.7, paint: "ink" },
      { d: "M4.4 13H29", width: 4.4, paint: "accent" },
    ],
  },
  // La flecha señala y la silla dice qué pasa: con quién se sienta.
  seat: {
    hotspot: [2, 2],
    fallback: "pointer",
    strokes: [
      { d: "M2 2L2 13.6L5.2 10.8L7.4 15.2L9.8 14L7.7 9.8L11.8 9.4Z", paint: "ink" },
      { d: "M26.4 9.5L24.6 20.5", width: 3.6, paint: "accent" },
      { d: "M14.6 20.6H24.4", width: 3.6, paint: "accent" },
      { d: "M16.4 16.2H22.6", width: 2, paint: "ink" },
      { d: "M19.8 22.4V28.4M15.4 29H24.2M14.2 21L11.6 26.4H9.4", width: 2, paint: "ink" },
    ],
  },
  // El espejo de mano con que el barbero enseña cómo quedó.
  look: {
    hotspot: [13, 12],
    fallback: "zoom-in",
    rotate: -32,
    strokes: [
      { d: "M16 21V29.5", width: 4.4, paint: "accent" },
      { d: MIRROR, paint: "paper" },
      { d: MIRROR, width: 2.4, paint: "ink" },
      { d: "M11.8 12L16.8 7M15.2 15.2L20.2 10.2", width: 1.7, paint: "accent" },
    ],
  },
};

export const BARBER_CURSOR_IDS = Object.keys(BARBER_CURSORS) as BarberCursorId[];

/** Un dibujo de puntero como SVG suelto: primero el contorno claro de todo y encima la tinta. */
export function cursorSvg(strokes: readonly CursorStroke[], accent: string, rotate?: number): string {
  const colors: Record<CursorStroke["paint"], string> = { ink: INK, accent, paper: PAPER };
  const line = (d: string, color: string, width: number, fill = "none"): string => `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
  const halo = strokes.map(({ d, width }) => line(d, PAPER, (width ?? 0) + HALO_PX, width ? "none" : PAPER)).join("");
  const ink = strokes.map(({ d, width, paint }) => (width ? line(d, colors[paint], width) : line(d, colors[paint], 0.6, colors[paint]))).join("");
  const turn = rotate ? ` transform="rotate(${rotate} 16 16)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CURSOR_SIZE_PX}" height="${CURSOR_SIZE_PX}" viewBox="0 0 32 32"><g${turn} stroke-linecap="round" stroke-linejoin="round">${halo}${ink}</g></svg>`;
}

export const cursorSvgUrl = (svg: string): string => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** El de la barbería, tal como lo pinta el navegador; la doc enseña este mismo. */
export const barberCursorSvg = (id: BarberCursorId, accent: string): string => cursorSvg(BARBER_CURSORS[id].strokes, accent, BARBER_CURSORS[id].rotate);

export const barberCursorUrl = (id: BarberCursorId, accent: string): string => cursorSvgUrl(barberCursorSvg(id, accent));

/** El valor completo de `cursor`: dibujo, punto que hace clic y puntero del sistema de respaldo. */
export function barberCursor(id: BarberCursorId, accent: string): string {
  const { hotspot, fallback } = BARBER_CURSORS[id];
  return `url("${barberCursorUrl(id, accent)}") ${hotspot.join(" ")}, ${fallback}`;
}

/** Los cuatro tokens con el acento del tema. Sin ellos, `tokens.css` deja los del sistema. */
export function buildCursorTokens(accent: string): ThemeTokens {
  return Object.fromEntries(BARBER_CURSOR_IDS.map((id) => [`--cursor-${id}`, barberCursor(id, accent)]));
}
