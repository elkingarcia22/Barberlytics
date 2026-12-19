/**
 * Catálogo de tipografías que un tema puede usar.
 *
 * Cada familia ocupa un papel distinto. Las primeras son de interfaz; las
 * últimas traen el carácter de barbería y se ofrecen ya emparejadas en
 * `FONT_PAIRINGS`. Todas están entre las mejor valoradas para
 * interfaz hoy —alto x-height, aperturas abiertas, formas desambiguadas y
 * ejes variables— y todas son gratuitas y de licencia abierta.
 *
 * La carga es perezosa: solo se inyecta la hoja de estilos de la fuente que
 * se elige, nunca todo el catálogo.
 */

export type FontId =
  | "inter"
  | "geist"
  | "plus-jakarta"
  | "satoshi"
  | "dm-sans"
  | "plex-sans"
  | "space-grotesk"
  | "fraunces"
  | "barlow"
  | "barlow-condensed"
  | "bitter"
  | "jost"
  | "bricolage"
  | "figtree"
  | "archivo"
  | "system";

/** Fuente de títulos: una del catálogo o la misma del cuerpo. */
export type HeadingFontId = FontId | "same";

/** De dónde sale la fuente; determina qué orígenes debe permitir la CSP. */
export type FontSource = "google" | "fontshare" | "local" | "system";

export interface FontOption {
  id: FontId;
  name: string;
  description: string;
  /** Pila CSS completa. */
  family: string;
  category: "sans" | "serif" | "system";
  source: FontSource;
  /** Hoja de estilos a inyectar; ausente si es local o del sistema. */
  stylesheet?: string;
}

const SANS_FALLBACK = "system-ui, -apple-system, 'Segoe UI', sans-serif";
const SERIF_FALLBACK = "Georgia, 'Times New Roman', serif";

const google = (family: string) => `https://fonts.googleapis.com/css2?family=${family}&display=swap`;

export const FONT_OPTIONS: readonly FontOption[] = [
  {
    id: "inter",
    name: "Inter",
    description: "El referente de interfaz: neutra, densa y legible a 12px. La opción segura.",
    family: `'Inter', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900"),
  },
  {
    id: "geist",
    name: "Geist",
    description: "Mecánica y compacta. Hecha para paneles densos y herramientas técnicas.",
    family: `'Geist Variable', ${SANS_FALLBACK}`,
    category: "sans",
    source: "local",
  },
  {
    id: "plus-jakarta",
    name: "Plus Jakarta Sans",
    description: "Profesional pero cálida. Cansa menos en pantallas que se miran horas.",
    family: `'Plus Jakarta Sans', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800"),
  },
  {
    id: "satoshi",
    name: "Satoshi",
    description: "Grotesca con esqueleto geométrico: carácter propio sin perder neutralidad.",
    family: `'Satoshi', ${SANS_FALLBACK}`,
    category: "sans",
    source: "fontshare",
    stylesheet: "https://api.fontshare.com/v2/css?f%5B%5D=satoshi@300,400,500,700,900&display=swap",
  },
  {
    id: "dm-sans",
    name: "DM Sans",
    description: "Geométrica de bajo contraste, pensada para tamaños pequeños y tablas.",
    family: `'DM Sans', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000"),
  },
  {
    id: "plex-sans",
    name: "IBM Plex Sans",
    description: "Humanista con aire corporativo y cobertura multilingüe amplia.",
    family: `'IBM Plex Sans', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400"),
  },
  {
    id: "space-grotesk",
    name: "Space Grotesk",
    description: "La más marcada del catálogo. Para titulares y producto con tono técnico.",
    family: `'Space Grotesk', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Space+Grotesk:wght@300..700"),
  },
  {
    id: "fraunces",
    name: "Fraunces",
    description: "La serif variable de referencia, con ejes ópticos. Solo para títulos.",
    family: `'Fraunces', ${SERIF_FALLBACK}`,
    category: "serif",
    source: "google",
    stylesheet: google("Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900"),
  },
  {
    id: "barlow",
    name: "Barlow",
    description: "Nacida de las placas y señales de carretera: sobria, estrecha y muy legible en listas.",
    family: `'Barlow', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Barlow:wght@400;500;600;700"),
  },
  {
    id: "barlow-condensed",
    name: "Barlow Condensed",
    description: "La versión de rótulo: alta y apretada, como el letrero de la puerta. Solo para títulos.",
    family: `'Barlow Condensed', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Barlow+Condensed:wght@400;500;600;700"),
  },
  {
    id: "bitter",
    name: "Bitter",
    description: "Serif de remates gruesos, aire de cartel antiguo. Solo para títulos.",
    family: `'Bitter', ${SERIF_FALLBACK}`,
    category: "serif",
    source: "google",
    stylesheet: google("Bitter:ital,wght@0,100..900;1,100..900"),
  },
  {
    id: "jost",
    name: "Jost",
    description: "Geométrica de los años veinte: círculos perfectos y aire de barbería art déco.",
    family: `'Jost', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Jost:ital,wght@0,100..900;1,100..900"),
  },
  {
    id: "bricolage",
    name: "Bricolage Grotesque",
    description: "Con trazos irregulares de taller: cercana y hecha a mano. Solo para títulos.",
    family: `'Bricolage Grotesque', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Bricolage+Grotesque:opsz,wght@12..96,200..800"),
  },
  {
    id: "figtree",
    name: "Figtree",
    description: "Amable y limpia, con cifras claras. Acompaña bien a un título con carácter.",
    family: `'Figtree', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Figtree:ital,wght@0,300..900;1,300..900"),
  },
  {
    id: "archivo",
    name: "Archivo",
    description: "Grotesca firme de titular de prensa: directa y urbana sin perder lectura.",
    family: `'Archivo', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Archivo:ital,wght@0,100..900;1,100..900"),
  },
  {
    id: "system",
    name: "Sistema",
    description: "La fuente nativa de cada plataforma; cero descarga y cero desplazamiento.",
    family: SANS_FALLBACK,
    category: "system",
    source: "system",
  },
];

export type FontPairingId = "letrero" | "vintage" | "deco" | "artesanal" | "urbana";

export interface FontPairing {
  id: FontPairingId;
  name: string;
  /** Una línea para quien elige: qué barbería suena así. */
  description: string;
  heading: FontId;
  body: FontId;
}

/**
 * Las cinco parejas que se ofrecen en «Personalización». Quien lleva la barbería elige un carácter,
 * no dos familias sueltas. Requisito para entrar: el cuerpo se lee a 12 px y sus cifras tabulares
 * miden todas lo mismo (los precios cuadran en columna; DM Sans, por ejemplo, no lo cumple).
 */
export const FONT_PAIRINGS: readonly FontPairing[] = [
  { id: "letrero", name: "Letrero", description: "Alta y apretada, como el rótulo de la puerta.", heading: "barlow-condensed", body: "barlow" },
  { id: "vintage", name: "Vintage", description: "Remates gruesos de cartel antiguo, de barbería de toda la vida.", heading: "bitter", body: "plex-sans" },
  { id: "deco", name: "Art déco", description: "Geométrica de los años veinte, limpia y elegante.", heading: "jost", body: "jost" },
  { id: "artesanal", name: "Artesanal", description: "Trazo de taller, cercana y con personalidad.", heading: "bricolage", body: "figtree" },
  { id: "urbana", name: "Urbana", description: "Firme y directa, de barbería de barrio actual.", heading: "archivo", body: "archivo" },
];

export function findFontPairing(id: string): FontPairing | undefined {
  return FONT_PAIRINGS.find((pairing) => pairing.id === id);
}

/** La pareja que coincide con lo elegido; `null` si es una mezcla propia. */
export function matchFontPairing(body: FontId, heading: HeadingFontId): FontPairingId | null {
  const headingId = resolveHeadingFont(heading, body).id;
  return FONT_PAIRINGS.find((pairing) => pairing.body === body && pairing.heading === headingId)?.id ?? null;
}

export const DEFAULT_BODY_FONT: FontId = "inter";
export const DEFAULT_HEADING_FONT: HeadingFontId = "same";

export function findFont(id: string | null | undefined): FontOption {
  return FONT_OPTIONS.find((font) => font.id === id) ?? FONT_OPTIONS[0];
}

export function isFontId(value: unknown): value is FontId {
  return typeof value === "string" && FONT_OPTIONS.some((font) => font.id === value);
}

export function resolveHeadingFont(heading: HeadingFontId, body: FontId): FontOption {
  return findFont(heading === "same" ? body : heading);
}

export function fontStylesheetUrl(font: FontOption): string | undefined {
  return font.stylesheet;
}

/**
 * Inyecta la hoja de estilos de una fuente una sola vez. Geist viene en el
 * paquete (`@fontsource-variable/geist`) y Sistema no descarga nada, así que
 * ninguna de las dos pasa por aquí.
 */
export function ensureFontLoaded(font: FontOption): void {
  if (typeof document === "undefined") return;
  const url = fontStylesheetUrl(font);
  if (!url) return;
  const id = `thema-font-${font.id}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = url;
  document.head.appendChild(link);
}
