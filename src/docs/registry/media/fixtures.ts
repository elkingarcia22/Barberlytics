import type { MediaItem } from "@/components/media";

/**
 * Imágenes de mentira para el grupo "media": SVG inline como data URI, con un
 * degradado y una etiqueta. Sin assets ni URLs externas.
 */

const PALETTE: Record<string, [string, string]> = {
  azul: ["#2563eb", "#7c3aed"],
  verde: ["#059669", "#0ea5e9"],
  naranja: ["#ea580c", "#f59e0b"],
  rosa: ["#db2777", "#f97316"],
  gris: ["#475569", "#94a3b8"],
  violeta: ["#6d28d9", "#db2777"],
};

export type PlaceholderTone = keyof typeof PALETTE;

export function placeholder(label: string, tone: PlaceholderTone = "azul", width = 640, height = 360): string {
  const [from, to] = PALETTE[tone];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="${width}" height="${height}" fill="url(#g)"/>
  <circle cx="${width * 0.82}" cy="${height * 0.25}" r="${height * 0.28}" fill="#ffffff" fill-opacity="0.12"/>
  <text x="${width / 2}" y="${height / 2}" fill="#ffffff" font-family="Inter, system-ui, sans-serif" font-size="${Math.round(height * 0.11)}" font-weight="700" text-anchor="middle" dominant-baseline="middle">${label}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const PLACEHOLDER_SNIPPET = `// Placeholder SVG inline; en producción \`src\` es la URL real
const placeholder = (label: string) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(\`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">
    <rect width="640" height="360" fill="#2563eb"/>
    <text x="320" y="180" fill="#fff" font-size="40" text-anchor="middle">\${label}</text>
  </svg>\`);`;

export const CUT_ITEMS: MediaItem[] = [
  { id: "fade", title: "Corte degradado bajo", description: "Degradado desde la piel y raya a navaja.", src: placeholder("Fade", "azul"), kind: "image", badge: "Nuevo", metadata: "12 dic · Mateo Vargas" },
  { id: "beard", title: "Barba perfilada", description: "Toalla caliente, perfilado y aceite.", src: placeholder("Barba", "verde"), kind: "image", metadata: "10 dic · Mateo Vargas" },
  { id: "texture", title: "Corte con textura", description: "Flequillo corto con textura y fade medio.", src: placeholder("Textura", "naranja"), kind: "image", metadata: "9 dic · Mateo Vargas" },
  { id: "combo", title: "Corte y barba", description: "El combo de siempre de Julián Ríos.", src: placeholder("Corte y barba", "rosa"), kind: "image", badge: "Popular", metadata: "7 dic · Mateo Vargas" },
  { id: "classic", title: "Corte clásico", description: "Tijera y máquina, peinado de lado.", src: placeholder("Clásico", "gris"), kind: "image", metadata: "5 dic · Mateo Vargas" },
  { id: "scissors", title: "Corte corto a tijera", description: "Laterales parejos, sin máquina.", src: placeholder("Tijera", "violeta"), kind: "image", metadata: "3 dic · Mateo Vargas" },
];

/** Ítems para bento: dos destacados con span y el resto simples. */
export const BENTO_ITEMS: MediaItem[] = [
  { ...CUT_ITEMS[0], src: placeholder("Fade", "azul", 960, 720), colSpan: 2, rowSpan: 2 },
  CUT_ITEMS[1],
  CUT_ITEMS[2],
  { ...CUT_ITEMS[3], src: placeholder("Corte y barba", "rosa", 960, 360), colSpan: 2 },
  CUT_ITEMS[4],
  CUT_ITEMS[5],
];

/** Ítems sin `src`: muestran el icono según `kind`. */
export const ICON_ITEMS: MediaItem[] = [
  { id: "img", title: "Fachada de la sucursal", kind: "image", metadata: "PNG" },
  { id: "vid", title: "Recorrido del local", kind: "video", metadata: "MP4" },
  { id: "doc", title: "Contrato del local", kind: "document", metadata: "PDF" },
  { id: "oth", title: "Fotos de cortes", kind: "other", metadata: "ZIP" },
];
