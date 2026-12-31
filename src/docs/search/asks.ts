import { stem, wordsOf } from "@/lib/search/textStem";
import { MOBILE_ROOTS } from "./concepts";

/**
 * Cómo pregunta quien no conoce el sistema: «cómo hago…», «cómo importo…», «reglas de…», «cuál uso…»,
 * «qué es…». De la frase salen dos cosas: qué quiere saber y sobre qué. Lo que se contesta con cada
 * una se arma en `pieceAnswers.ts` con lo que ya dice la ficha.
 */
export type AskKind = "importar" | "reglas" | "cual" | "que-es" | "hacer";

export interface Ask {
  kind: AskKind;
  /** De qué se pregunta, en raíces y sin las palabras de la pregunta: «cómo hago una tabla» → `tabla`. */
  topic: readonly string[];
  /** Lo mismo, como se escribió: con eso se busca la respuesta. */
  words: string;
}

/** En orden: la primera que coincide manda. «No sé cómo importar» es importar, no «cómo». */
const KINDS: readonly { kind: AskKind; match: RegExp }[] = [
  { kind: "importar", match: /\b(i[mn]port\w*|traigo|traer|instalo un\w*|de donde (saco|sale|viene)|incluyo|incluir)\b/ },
  { kind: "reglas", match: /\b(reglas?|normas?|buenas practicas|malas practicas|errores (comunes|tipicos)|que (no )?(debo|puedo) (evitar|hacer con)|que no (debo|puedo|hay que)|que tener en cuenta|que debo tener en cuenta|recomendaciones|consejos|haz y evita|rules|best practices)\b/ },
  { kind: "cual", match: /\b(cual(es)?|que (componente|pieza|boton|tipo|variante|color|tamano|letra|campo|grafica|ventana)|que (uso|usar)|depende|segun|which|what (should|do) i use)\b/ },
  { kind: "que-es", match: /^(que (es|son|significa|quiere decir)|para que (es|sirve|sirven|se usa)|what (is|are|s))\b/ },
  { kind: "hacer", match: /\b(como(?! se (ve|ven|llama)\b)|hola|how|quiero|necesito|necesita|no se|no entiendo|que (debo|tengo que|hay que|necesito) hacer|que hago para|dame|muestrame|ejemplos? de|codigo (de|para|del)|ayuda|pasos para|manera de|forma de)\b/ },
];

/** Palabras de la pregunta, no del tema. */
const FILLER = new Set(
  wordsOf(
    `como que cual cuales cuando donde porque por para de del con sin sobre en el la los las lo un una unos unas mi mis me se si no y o a al es son ser esta este esto esa ese eso hay
    hago hacer haga hace hacemos uso usar usa use usarlo utilizo utilizar pongo poner pone coloco colocar meto meter creo crear crea agrego agregar anado anadir sumo sumar armo armar construyo construir
    implemento implementar implementa importo importar importa traigo traer incluyo incluir muestro mostrar enseno necesito necesita quiero quisiera debo debe deberia tengo tener puedo puede podria
    entiendo entender saber sabe se sirve significa decir quiere ayuda ayudame hola dame muestrame ver ejemplo ejemplos favor porfa alguien algo
    regla reglas norma normas buenas malas practicas errores comunes tipicos evitar cuenta recomendaciones consejos
    componente componentes pieza piezas elemento pantalla sistema diseno vaho proyecto codigo aqui mejor correcta correctamente bien
    depende caso segun forma manera pasos tipo nuevo nueva how do does doesn t s re there should me show i it to the an what is are which use add create make import rules best for in my`
  ).map(stem)
);

/** Como se escribe con prisa: «q uso», «xq no cierra», «cmo importo». */
const SHORTHAND: readonly [RegExp, string][] = [
  [/(^|\s)(xq|pq|xk|porq|x q|por q)(?=\s|$)/gi, "$1por que"],
  [/(^|\s)(q|k|ke)(?=\s|$)/gi, "$1que"],
  [/(^|\s)(cmo|komo|coom|cm)(?=\s|$)/gi, "$1como"],
];
export const spellOut = (query: string): string => SHORTHAND.reduce((text, [from, to]) => text.replace(from, to), query);

export function askOf(query: string): Ask | undefined {
  const text = wordsOf(query.replace(/[¿?¡!]/g, " ")).join(" ");
  const kind = KINDS.find(({ match }) => match.test(text))?.kind;
  if (!kind) return undefined;
  return { kind, topic: topicOf(query), words: namesIn(query).join(" ") };
}

/** Las palabras que nombran algo. */
const namesIn = (query: string): string[] => wordsOf(query.replace(/(\p{Ll}|\d)(\p{Lu})/gu, "$1 $2")).filter((word) => !FILLER.has(stem(word)));

/** De qué se habla, en raíces. «En la app» dice dónde, no de qué: solo cuenta si no hay otra cosa. */
export function topicOf(query: string): string[] {
  const roots = namesIn(query).map(stem);
  const rest = roots.filter((root) => !MOBILE_ROOTS.has(root));
  return rest.length ? rest : roots;
}

/** Temas que no son una pieza sino una página entera: «reglas de los colores», «cómo pongo un icono». */
const TOPIC_PAGES: Readonly<Record<string, string>> = {
  "foundation:colors": "color colores tinta tokens token",
  "foundation:typography": "letra letras tipografia fuente fuentes",
  "foundation:spacing": "espacio espacios espaciado separacion margen margenes",
  "foundation:radius": "radio radios sombra sombras esquinas bordes",
  "foundation:icons": "icono iconos",
  "foundation:motion": "animacion animaciones movimiento transicion transiciones motion",
  "foundation:themes": "tema temas oscuro modo dark",
  "foundation:language": "idioma idiomas traduccion traducciones traducir",
  "foundation:voice": "voz tono textos texto escribir escritura redaccion redactar palabras copy",
  "foundation:mobile": "movil telefono celular app",
  "foundation:gestures": "gesto gestos",
  "foundation:cursors": "cursor cursores puntero punteros",
  "guide:formularios": "formulario formularios form",
  "guide:ventanas": "ventanas overlays modales",
  "guide:estados": "estados avisos mensajes",
  "guide:filtrar": "filtro filtros filtrar",
  "guide:tableros": "tablero tableros dashboard cifras graficas graficos",
  "guide:botones": "botones",
  "guide:modulo": "modulo modulos",
};
const PAGE_OF = new Map(Object.entries(TOPIC_PAGES).flatMap(([id, words]) => words.split(" ").map((word) => [stem(word), id] as const)));

/** La página de la que se habla, si todo el tema la nombra. */
export function pageOf(topic: readonly string[]): string | undefined {
  const pages = new Set(topic.map((word) => PAGE_OF.get(word)));
  const [page] = pages;
  return pages.size === 1 ? page : undefined;
}
