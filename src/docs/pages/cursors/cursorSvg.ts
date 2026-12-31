/** Las guías de los punteros del sistema, dibujadas para la doc: en el producto los pinta cada equipo. */
export interface CursorStroke {
  d: string;
  /** Con grosor es una línea; sin él, una figura rellena. */
  width?: number;
  paint: "ink" | "paper";
}

/** 32 px es el tamaño que todos los navegadores pintan; uno más grande puede ignorarse. */
const CURSOR_SIZE_PX = 32;

/* Tinta oscura con contorno claro: se lee igual sobre papel, sobre gris y en modo oscuro. Van fijos
   porque el dibujo es una imagen aparte y no ve las variables de la página. */
const INK = "#16181d";
const PAPER = "#ffffff";
const HALO_PX = 3;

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
