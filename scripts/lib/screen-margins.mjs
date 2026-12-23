/**
 * El margen lateral de la app móvil (docs/movil/REGLAS.md, regla 2): lo pone la pantalla y con el token.
 * Busca los números sueltos que hacen de margen. No es un analizador: mira línea por línea y solo marca lo
 * que casi siempre es margen, para que el aviso se pueda creer.
 */

const HOW = "Si es el margen de la pantalla, `px-page`; si es el relleno de un bloque, `px-card`. Una pieza no trae margen lateral propio.";

/** `mx-4`, `-mx-4`…: de 8 px para arriba (menos es la separación entre dos cosas). */
const SIDE_MARGIN = /(?<![\w-])-?mx-(?:[2-9]|1\d|\[\d+px\])(?![\w.-])/;
/** El contenido de lo que se desplaza empieza en el margen de la pantalla. */
const SCROLL_CLASS = /contentContainerClassName=(?:"[^"]*"|\{[^}]*\})/;
const SCROLL_PADDING = /(?<![\w-])p[xlr]?-(?:[2-9]|1\d|\[\d+px\])(?![\w.-])/;
const SCROLL_STYLE = /contentContainerStyle=\{\{[^}]*\bpadding(?:Horizontal|Left|Right)?:\s*(?:[89]|[1-9]\d+)\b/;
/** Un `View` sin superficie con 16 o 20 a los lados está haciendo de pantalla. */
const VIEW = /<View\b[^>]*className=[^>]*/;
const VIEW_PADDING = /(?<![\w-])px-[45](?![\w.-])/;
const HAS_SURFACE = /(?<![\w-])(?:bg-|border|rounded|absolute|h-|min-h-|size-)/;

function matchIn(line) {
  const side = line.match(SIDE_MARGIN);
  // `-mx-2 px-2`: el tinte de lo que se toca sale por fuera y el texto no se mueve de su línea.
  const isBleed = side?.[0].startsWith("-") && line.includes(` p${side[0].slice(2)}`);
  if (side && !isBleed) return side[0];
  const scroll = line.match(SCROLL_CLASS)?.[0].match(SCROLL_PADDING);
  if (scroll) return scroll[0];
  if (SCROLL_STYLE.test(line)) return "padding en contentContainerStyle";
  const view = line.match(VIEW)?.[0];
  return view && !HAS_SURFACE.test(view) ? (view.match(VIEW_PADDING)?.[0] ?? null) : null;
}

/** Los márgenes laterales sueltos de un archivo de la app: `{ line, found, message }`. */
export function looseScreenMargins(text) {
  return text.split("\n").flatMap((line, index) => {
    if (/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)) return [];
    const found = matchIn(line);
    if (!found) return [];
    const inStyle = found.startsWith("padding") ? " En `contentContainerStyle`, `SCREEN_MARGIN` (`~/vaho/theme/spacing`)." : "";
    return [{ line: index + 1, found, message: `Margen lateral suelto (${found}). ${HOW}${inStyle}` }];
  });
}
