import type { ThemeTokens } from "./buildTokens";

/**
 * El puntero de la barbería: las tijeras, para tomar un espacio de la agenda. Todo lo demás (la mano, el
 * texto, la mano que agarra, la lupa) lo pone el sistema operativo y no se toca: la gente ya lo lee.
 *
 * Va en tinta con contorno claro, como los del sistema, sin el color del tema. Se nombra por lo que pasa
 * (`cursor-book`), no por el dibujo, y termina en un puntero del sistema por si no se puede pintar.
 */
export type BarberCursorId = "book";

export interface CursorStroke {
  d: string;
  /** Con grosor es una línea; sin él, una figura rellena. */
  width?: number;
  paint: "ink" | "paper";
}

interface CursorDrawing {
  /** El punto exacto que hace clic, en píxeles del dibujo. */
  hotspot: readonly [number, number];
  /** El puntero del sistema que sale si el dibujo no se puede pintar. */
  fallback: "pointer";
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

const RINGS = `${circle(21, 25, 3.5)}${circle(11, 25, 3.5)}`;

export const BARBER_CURSORS: Readonly<Record<BarberCursorId, CursorDrawing>> = {
  // Las puntas marcan el espacio que se toma, como la punta de la flecha.
  book: {
    hotspot: [5, 4],
    fallback: "pointer",
    rotate: -38,
    strokes: [
      { d: "M14.2 0.5L18.3 17.2L15 18.4Z", paint: "ink" },
      { d: "M17.8 0.5L13.7 17.2L17 18.4Z", paint: "ink" },
      { d: "M16.4 16.5L19.4 21.8M15.6 16.5L12.6 21.8", width: 2.4, paint: "ink" },
      { d: RINGS, paint: "paper" },
      { d: RINGS, width: 2, paint: "ink" },
    ],
  },
};

export const BARBER_CURSOR_IDS = Object.keys(BARBER_CURSORS) as BarberCursorId[];

/** Un dibujo de puntero como SVG suelto: primero el contorno claro de todo y encima la tinta. */
export function cursorSvg(strokes: readonly CursorStroke[], rotate?: number): string {
  const colors: Record<CursorStroke["paint"], string> = { ink: INK, paper: PAPER };
  const line = (d: string, color: string, width: number, fill = "none"): string => `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}"/>`;
  const halo = strokes.map(({ d, width }) => line(d, PAPER, (width ?? 0) + HALO_PX, width ? "none" : PAPER)).join("");
  const ink = strokes.map(({ d, width, paint }) => (width ? line(d, colors[paint], width) : line(d, colors[paint], 0.6, colors[paint]))).join("");
  const turn = rotate ? ` transform="rotate(${rotate} 16 16)"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CURSOR_SIZE_PX}" height="${CURSOR_SIZE_PX}" viewBox="0 0 32 32"><g${turn} stroke-linecap="round" stroke-linejoin="round">${halo}${ink}</g></svg>`;
}

export const cursorSvgUrl = (svg: string): string => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/** El de la barbería, tal como lo pinta el navegador; la doc enseña este mismo. */
export const barberCursorSvg = (id: BarberCursorId): string => cursorSvg(BARBER_CURSORS[id].strokes, BARBER_CURSORS[id].rotate);

export const barberCursorUrl = (id: BarberCursorId): string => cursorSvgUrl(barberCursorSvg(id));

/** El valor completo de `cursor`: dibujo, punto que hace clic y puntero del sistema de respaldo. */
export function barberCursor(id: BarberCursorId): string {
  const { hotspot, fallback } = BARBER_CURSORS[id];
  return `url("${barberCursorUrl(id)}") ${hotspot.join(" ")}, ${fallback}`;
}

/** Los cuatro tokens con el acento del tema. Sin ellos, `tokens.css` deja los del sistema. */
export function buildCursorTokens(): ThemeTokens {
  return Object.fromEntries(BARBER_CURSOR_IDS.map((id) => [`--cursor-${id}`, barberCursor(id)]));
}
