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
  | "newsreader"
  | "zodiak"
  | "switzer"
  | "hanken"
  | "cabinet"
  | "red-hat-display"
  | "red-hat-text"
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
const fontshare = (slug: string, weights: string) => `https://api.fontshare.com/v2/css?f%5B%5D=${slug}@${weights}&display=swap`;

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
    stylesheet: fontshare("satoshi", "300,400,500,700,900"),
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
    id: "newsreader",
    name: "Newsreader",
    description: "Serif de revista, suave y precisa, con cifras que cuadran. Solo para títulos.",
    family: `'Newsreader', ${SERIF_FALLBACK}`,
    category: "serif",
    source: "google",
    stylesheet: google("Newsreader:ital,opsz,wght@0,6..72,200..800;1,6..72,200..800"),
  },
  {
    id: "zodiak",
    name: "Zodiak",
    description: "Serif ancha de casa de lujo, con remates nítidos. Solo para títulos.",
    family: `'Zodiak', ${SERIF_FALLBACK}`,
    category: "serif",
    source: "fontshare",
    stylesheet: fontshare("zodiak", "400,700"),
  },
  {
    id: "switzer",
    name: "Switzer",
    description: "Suiza y serena, en la línea de Neue Haas: desaparece y deja leer.",
    family: `'Switzer', ${SANS_FALLBACK}`,
    category: "sans",
    source: "fontshare",
    stylesheet: fontshare("switzer", "400,500,600,700"),
  },
  {
    id: "hanken",
    name: "Hanken Grotesk",
    description: "Grotesca neutra y cálida, muy clara en listas y tablas.",
    family: `'Hanken Grotesk', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Hanken+Grotesk:ital,wght@0,100..900;1,100..900"),
  },
  {
    id: "cabinet",
    name: "Cabinet Grotesk",
    description: "Grotesca con carácter en las curvas. Solo para títulos.",
    family: `'Cabinet Grotesk', ${SANS_FALLBACK}`,
    category: "sans",
    source: "fontshare",
    stylesheet: fontshare("cabinet-grotesk", "400,500,700,800"),
  },
  {
    id: "red-hat-display",
    name: "Red Hat Display",
    description: "Geométrica abierta, de la familia de Gotham. Solo para títulos.",
    family: `'Red Hat Display', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Red+Hat+Display:ital,wght@0,300..900;1,300..900"),
  },
  {
    id: "red-hat-text",
    name: "Red Hat Text",
    description: "La versión de lectura de Red Hat Display, con más aire a 12 px.",
    family: `'Red Hat Text', ${SANS_FALLBACK}`,
    category: "sans",
    source: "google",
    stylesheet: google("Red+Hat+Text:ital,wght@0,300..700;1,300..700"),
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

export type FontPairingId = "editorial" | "boutique" | "estudio" | "urbana" | "moderna";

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
 * Siguen lo que usan las barberías de referencia: serif suave con sans suiza (Fellow Barber) o una
 * grotesca con carácter (Blind Barber, Fresha). Nada de condensadas: en títulos de 16–24 px se ven apretadas.
 */
export const FONT_PAIRINGS: readonly FontPairing[] = [
  { id: "editorial", name: "Editorial", description: "Serif de revista con una sans suiza: barbería clásica, hecha hoy.", heading: "newsreader", body: "switzer" },
  { id: "boutique", name: "Boutique", description: "Serif ancha y nítida, de casa de lujo.", heading: "zodiak", body: "satoshi" },
  { id: "estudio", name: "Estudio", description: "Neutra y cálida: todo se lee a la primera.", heading: "hanken", body: "hanken" },
  { id: "urbana", name: "Urbana", description: "Con carácter en los títulos y calma en los textos.", heading: "cabinet", body: "switzer" },
  { id: "moderna", name: "Moderna", description: "Geométrica, abierta y limpia.", heading: "red-hat-display", body: "red-hat-text" },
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
