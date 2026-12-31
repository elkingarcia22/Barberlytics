import { stem, wordsOf } from "@/lib/search/textStem";

/**
 * Cómo pregunta la gente: palabras que valen lo mismo y lo que pide cada manera de preguntar. Es lo
 * que se amplía cuando una búsqueda razonable no encuentra nada.
 */

/** Grupos de palabras equivalentes: el oficio, el español corriente y los nombres del código. */
export const SYNONYMS: readonly (readonly string[])[] = [
  ["boton", "button", "cta", "llamado a la accion"],
  ["modal", "dialog", "dialogo", "ventana", "popup", "pop up", "ventana emergente", "ventana centrada"],
  ["cajon", "drawer", "panel lateral", "gaveta"],
  ["hoja", "sheet", "bottomsheet", "hoja inferior", "bottom sheet", "hoja de abajo"],
  ["confirmar", "confirm", "alertdialog", "confirmacion", "estas seguro"],
  ["toast", "aviso", "notificacion", "snackbar", "toaster"],
  ["alerta", "alert", "banner"],
  ["tabla", "table", "grid", "datatable"],
  ["lista", "list", "listado", "filas"],
  ["fila", "row", "renglon"],
  ["pestana", "tab", "tabs", "solapa"],
  ["menu", "dropdown", "desplegable"],
  ["selector", "select", "combobox", "lista desplegable"],
  ["campo", "input", "field", "caja de texto", "cuadro de texto"],
  ["formulario", "form", "forms"],
  ["casilla", "checkbox", "check"],
  ["interruptor", "switch", "toggle"],
  ["buscador", "search", "busqueda", "buscar", "lupa"],
  ["filtro", "filter", "filtrar"],
  ["tarjeta", "card", "cuadro"],
  ["insignia", "badge", "etiqueta", "chip", "tag", "pastilla"],
  ["avatar", "foto", "retrato"],
  ["icono", "icon", "glifo", "simbolo"],
  ["grafica", "chart", "grafico", "diagrama"],
  ["barras", "bar"],
  ["dona", "donut", "pie", "torta", "pastel", "grafica circular"],
  ["cifra", "metric", "metrica", "kpi", "indicador", "numero"],
  ["fecha", "date", "dia"],
  ["hora", "time", "horario"],
  ["periodo", "period", "rango", "range"],
  ["agenda", "calendario", "calendar", "scheduling", "schedule"],
  ["cita", "appointment", "reserva", "turno"],
  ["carga", "skeleton", "loading", "cargando", "loader", "spinner", "esqueleto"],
  ["vacio", "empty", "sin datos", "sin resultados"],
  ["paginacion", "pagination"],
  ["migas", "breadcrumb", "breadcrumbs", "migas de pan"],
  ["tooltip", "ayuda emergente", "globo"],
  ["acordeon", "accordion", "collapsible", "plegar", "desplegar"],
  ["subir", "upload", "adjuntar", "archivo"],
  ["navegacion", "navigation", "nav", "sidebar"],
  ["sidebar", "barra lateral", "menu lateral", "menu de la izquierda"],
  ["cabecera", "header", "encabezado", "barra superior"],
  ["footer", "pie de pagina", "pie de la ventana"],
  ["acciones", "tres puntos", "puntitos", "puntos suspensivos", "kebab"],
  ["atajo", "shortcut", "tecla", "keyboard"],
  ["ia", "ai", "inteligencia artificial", "clipper", "agente", "asistente"],
  ["chat", "conversacion"],
  ["voz", "tono", "redaccion", "copy", "como escribir"],
  ["color", "colores", "paleta", "tinta"],
  ["oscuro", "dark", "modo oscuro", "noche"],
  ["claro", "light", "modo claro"],
  ["tema", "theme", "apariencia"],
  ["letra", "tipografia", "fuente", "font", "typography", "texto"],
  ["titulo", "heading", "encabezado"],
  ["esquina", "radio", "radius", "redondeado", "bordes redondeados", "radio de las tarjetas", "radio del borde", "border radius"],
  ["sombra", "shadow", "elevacion"],
  ["espacio", "spacing", "margen", "margin", "gap", "padding", "separacion", "espaciado"],
  ["animacion", "motion", "movimiento", "transicion", "animar"],
  ["duracion", "duration", "velocidad", "milisegundos"],
  ["curva", "ease", "easing"],
  ["capa", "zindex", "z index", "z-index", "encima"],
  ["cursor", "puntero", "raton", "mouse"],
  ["gesto", "gesture", "gestos"],
  ["deslizar", "swipe", "swiperow", "arrastrar de lado"],
  ["arrastrar", "drag", "sortable", "reordenar", "mover", "ordenar", "drag and drop"],
  ["pellizcar", "pinch", "zoom", "ampliar"],
  ["mantener", "longpress", "long press", "mantener pulsado", "pulsacion larga"],
  ["vibracion", "haptic", "haptico", "haptics", "vibrar"],
  ["resorte", "spring", "rebote"],
  ["jalar", "refresh", "actualizar", "tirar para actualizar", "pull to refresh", "recargar"],
  ["tactil", "touch", "tocar", "dedo", "hitslop", "blanco", "area tactil", "pulsar"],
  ["pulgar", "thumb", "alcance"],
  ["teclado", "keyboard", "keyboardfooter"],
  ["contraste", "contrast", "wcag", "legible"],
  ["accesibilidad", "a11y", "accesible", "accessibility"],
  ["lector", "voiceover", "talkback", "lector de pantalla", "screen reader"],
  ["contenedor", "container", "ancho de pagina", "ancho de la pagina", "ancho maximo", "max width"],
  ["segura", "safe area", "notch", "isla dinamica", "muesca"],
  ["ancho", "width", "breakpoint", "responsive", "punto de quiebre", "adaptable"],
  ["conexion", "offline", "modo avion", "sin senal", "sin conexion", "sin internet", "desconectado"],
  ["camara", "camera", "escanear", "tomar foto", "selfie"],
  ["permiso", "permission", "acceso", "rol", "roles"],
  ["guardar", "save"],
  ["borrar", "delete", "eliminar", "destructive", "quitar"],
  ["error", "fallo", "falla", "invalido", "validacion"],
  ["deshacer", "undo"],
  ["copiar", "copy", "clipboard"],
  ["codigo", "code", "import", "importar"],
  ["dinero", "money", "precio", "moneda", "currency"],
  ["celular", "phone", "telefonico"],
  ["imagen", "image", "galeria", "gallery"],
  ["paso", "stepper", "wizard", "pasos"],
  ["opcion", "option", "radio group", "elegir una"],
  ["marca", "logo", "brand", "isotipo", "logotipo"],
  ["bloque", "block"],
  ["comentario", "comment", "feedback", "opinion"],
  ["cambio", "change", "historial", "changelog", "novedades", "version", "breaking"],
  ["idioma", "language", "locale", "i18n", "traducir", "traduccion", "internacionalizacion", "ingles"],
  ["csv", "excel", "hoja de calculo", "xlsx", "planilla"],
  ["clave", "contrasena", "password"],
  ["correo", "email", "mail"],
  ["biometria", "face id", "touch id", "huella", "biometric"],
  ["estrella", "rating", "calificacion", "puntuacion"],
  ["arbol", "tree", "jerarquia"],
  ["carrusel", "carousel", "slider de fotos"],
  ["recorrido", "tour", "onboarding", "guia paso a paso"],
  ["resumen", "summary"],
  ["enlace", "link", "vinculo", "hipervinculo"],
  ["enero", "ene"], ["febrero", "feb"], ["marzo", "mar"], ["abril", "abr"], ["junio", "jun"], ["julio", "jul"],
  ["agosto", "ago"], ["septiembre", "sep"], ["octubre", "oct"], ["noviembre", "nov"], ["diciembre", "dic"],
];

/**
 * La pieza que recomienda el sistema para cada nombre corriente, por su id: «modal» es ModalShell y no
 * Dialog, porque la ficha de Dialog manda a ModalShell. Sale delante al buscarla y al comparar.
 */
export const PIECE_NAMES: Readonly<Record<string, readonly string[]>> = {
  button: ["boton", "cta"],
  "modal-shell": ["modal", "ventana", "ventana emergente", "popup"],
  "drawer-shell": ["cajon", "drawer", "panel lateral"],
  sheet: ["hoja", "hoja inferior"],
  dialog: ["dialogo"],
  "confirm-dialog": ["confirmacion", "confirmar", "eliminar", "borrar"],
  "bottom-sheet": ["bottom sheet", "bottomsheet"],
  "app-sidebar": ["menu lateral", "sidebar", "barra lateral"],
  "page-header": ["cabecera", "encabezado"],
  "row-actions-menu": ["tres puntos", "menu de tres puntos", "mas acciones", "puntitos", "acciones por fila"],
  "thema-carousel": ["carrusel"],
  "input-otp": ["codigo de verificacion", "otp"],
  "number-field": ["cantidad"],
  "import-csv-panel": ["excel", "csv", "importar excel"],
  "empty-state": ["pantalla vacia", "estado vacio", "vacio"],
  kbd: ["atajo", "atajos", "atajos de teclado"],
  "keyboard-footer": ["barra del teclado"],
  tree: ["arbol"],
  rating: ["estrellas", "calificacion"],
  "date-picker": ["fecha", "campo de fecha", "selector de fecha"],
  "date-range-picker": ["fecha para un rango", "desde hasta", "rango de fechas", "calendario de rango"],
  "time-picker": ["hora", "selector de hora"],
  "thema-toaster": ["toast", "snackbar", "notificacion"],
  "table-shell": ["tabla", "datatable", "data table"],
  "single-select": ["selector", "lista desplegable"],
  "searchable-select": ["combobox", "autocompletar"],
  "thema-tabs": ["pestana", "pestanas", "tabs"],
  "global-search": ["buscador general", "busqueda general"],
  sortable: ["reordenar", "drag and drop"],
  switch: ["interruptor", "toggle"],
  checkbox: ["casilla"],
  input: ["campo", "campo de texto"],
  "file-upload": ["subir archivo", "subir archivos", "adjuntar", "adjuntar archivo"],
  "image-cropper": ["recortar foto", "recortar imagen", "recortar una foto"],
  "rich-text-editor": ["editor de texto", "texto enriquecido", "texto con formato", "negrita", "negritas", "rich text", "wysiwyg"],
  "phone-input": ["numero de telefono", "telefono con pais", "campo de telefono"],
  "action-fab": ["boton flotante"],
  "guided-tour": ["tutorial", "recorrido", "onboarding"],
  "row-context-menu": ["clic derecho", "menu de clic derecho"],
  "event-calendar": ["agenda"],
  "resource-day-grid": ["agenda por barbero"],
  "account-menu": ["cerrar sesion", "menu de cuenta", "perfil del usuario"],
  "company-menu": ["cambiar de sucursal", "cambiar de empresa"],
  timeline: ["linea de tiempo"],
  kanban: ["trello", "tablero de columnas"],
  card: ["tarjeta", "tarjetas"],
  "bar-chart": ["barras", "grafica de barras", "grafico de barras"],
  "line-chart": ["grafica de linea", "grafica de lineas", "grafico de linea"],
  "donut-chart": ["dona", "torta", "grafica de torta", "anillo"],
  "search-field": ["barra de busqueda"],
  separator: ["separador", "linea divisoria", "divisor"],
};

/** Las páginas también tienen nombre corriente. Sale delante al buscarlo. */
export const PAGE_NAMES: Readonly<Record<string, readonly string[]>> = {
  "foundation:themes": ["modo oscuro", "dark mode", "modo claro", "tema"],
  "foundation:language": ["i18n", "idiomas", "traducir"],
  "guide:cambios": ["cambios", "novedades", "changelog", "que cambio", "breaking"],
  "foundation:radius": ["bordes redondeados", "border radius", "sombras"],
  "foundation:spacing": ["margenes", "padding", "gap"],
  "foundation:spacing/contenedores": ["ancho de pagina", "ancho de la pagina", "ancho maximo", "contenedor"],
  "foundation:spacing/movil/bordes": ["notch", "safe area", "area segura", "isla dinamica", "muesca"],
  "foundation:typography": ["letra", "fuente", "tamano de letra"],
  "foundation:motion/capas": ["z index", "z-index", "capas"],
  "foundation:motion": ["animacion", "animaciones"],
  "foundation:mobile/ancho": ["responsive", "breakpoint", "breakpoints"],
};

/** Con qué más se busca una página, además de su nombre y su id. */
export const PAGE_KEYWORDS: Readonly<Record<string, string>> = {
  themes: "modo oscuro claro dark light mode cambiar",
  language: "i18n traducir locale",
  cambios: "changelog historial novedades breaking",
  mobile: "responsive telefono app",
  spacing: "ancho de pagina margenes padding gap",
  typography: "fuente letra tamano",
};

/** Palabras que dicen «en el teléfono». Suben lo de móvil y no hacen falta para encontrar. */
const MOBILE_WORDS = ["movil", "moviles", "mobile", "telefono", "telefonos", "celular", "celulares", "app", "iphone", "ios", "android", "nativo", "nativa", "expo", "react-native", "tablet", "tableta", "ipad", "smartphone"];

export type Facet =
  | "pagina"
  | "seccion"
  | "que"
  | "cuando"
  | "trampa"
  | "tipo"
  | "medida"
  | "estado"
  | "caso"
  | "anatomia"
  | "toque"
  | "ejemplo"
  | "prop"
  | "regla"
  | "accesibilidad"
  | "cambio"
  | "disposicion"
  | "respuesta"
  | "token"
  | "icono"
  | "palabra";

interface Intent {
  /** Cómo se reconoce en la pregunta, ya sin tildes. */
  match: RegExp;
  /** Las palabras que la forman: ayudan, pero no se exigen. */
  words: string;
  facets: Partial<Record<Facet, number>>;
}

const INTENTS: readonly Intent[] = [
  { match: /\b(cuanto mide|cuanto miden|que tamano|que tan grande|medidas?|tamanos?|alto|altura|ancho|pixeles|px|puntos)\b/, words: "mide miden tamano grande medida alto altura ancho pixel px punto", facets: { medida: 2.4, respuesta: 1.6, token: 1.2 } },
  { match: /\b(cuando|en que caso|cual uso|cual usar|que uso|que pieza|que componente|elegir)\b/, words: "caso pieza componente elegir", facets: { cuando: 2.2, respuesta: 1.4, que: 1.3 } },
  { match: /\b(que es|que son|que significa|para que sirve|definicion)\b/, words: "significa sirve definicion", facets: { que: 2.4, palabra: 1.8, pagina: 1.6 } },
  { match: /\b(como|ejemplo|codigo|implementar|instalar|importar)\b/, words: "ejemplo implementar", facets: { ejemplo: 1.5, seccion: 1.3, regla: 1.2, respuesta: 1.5 } },
  { match: /\b(puedo|puede|se puede|debo|permitido|esta bien|hay que|deberia|evitar|prohibido)\b/, words: "permitido evitar prohibido deberia", facets: { regla: 1.9, trampa: 1.6, respuesta: 1.7 } },
  { match: /\b(estados?|desactivado|cargando|hover|foco)\b/, words: "estado", facets: { estado: 1.8 } },
  { match: /\b(prop|props|propiedad|propiedades|parametro|parametros|api)\b/, words: "prop props propiedad propiedades parametro parametros api", facets: { prop: 2.4 } },
  { match: /\b(variantes?|tipos?)\b/, words: "variante tipo", facets: { tipo: 2 } },
  { match: /\b(cambio|cambios|nuevo|ultimo|historial|novedades)\b/, words: "cambio cambios ultimo nuevo historial novedades", facets: { cambio: 4 } },
  { match: /\b(accesib\w*|lector|voiceover|talkback|teclado|contraste)\b/, words: "", facets: { accesibilidad: 1.9, seccion: 1.6 } },
  { match: /\b(al tocar|toco|gesto|desliz\w*|arrastr\w*)\b/, words: "", facets: { toque: 1.7 } },
  { match: /\b(token|tokens|variable|variables)\b/, words: "token tokens variable variables", facets: { token: 2.6 } },
];

const rootsOf = (words: readonly string[]): string[] => words.flatMap(wordsOf).map(stem);
/** Decir «en el celular» no cambia de qué se habla. */
export const MOBILE_ROOTS: ReadonlySet<string> = new Set(rootsOf(MOBILE_WORDS));
const INTENT_ROOTS = INTENTS.map((intent) => rootsOf(intent.words.split(" ").filter(Boolean)));
const QUESTION = /^(que|como|cuando|cuanto|cuanta|cuantos|cuantas|cual|cuales|donde|por que|para que|puedo|se puede|debo|hay|existe|what|how|when|where|which|can|why)\b/;
/** Con tantas palabras ya no es un nombre: es una frase que espera respuesta. */
const PHRASE_WORDS = 4;

export interface Understanding {
  isMobile: boolean;
  isQuestion: boolean;
  /** «diferencia entre modal y cajón» → las dos partes. */
  compare?: readonly [string, string];
  /** Raíces que ayudan pero no se exigen. */
  optional: ReadonlySet<string>;
  facets: Partial<Record<Facet, number>>;
}

const COMPARE = [/differences? between (?:the |a )?(.+?) (?:and|or) (?:the |a )?(.+)$/, /diferencias? (?:hay )?entre (?:el |la |un |una )?(.+?) (?:y|o) (?:el |la |un |una )?(.+)$/, /^(.+?) (?:vs|versus|contra) (.+)$/, /^(?:uso |usar |es mejor |que es mejor )?(?:el |la |un |una )?(\S+) o (?:el |la |un |una )?(\S+)$/];

/** Lo que se está preguntando, además de sobre qué. */
export function understand(query: string): Understanding {
  const text = wordsOf(query.replace(/[¿?¡!]/g, " ")).join(" ");
  const words = text.split(" ").filter(Boolean);
  const isMobile = words.some((word) => MOBILE_ROOTS.has(stem(word)));
  const active = INTENTS.map((intent, index) => ({ intent, roots: INTENT_ROOTS[index] })).filter(({ intent }) => intent.match.test(text));
  const optional = new Set([...(isMobile ? MOBILE_ROOTS : []), ...active.flatMap(({ roots }) => roots)]);
  const facets: Partial<Record<Facet, number>> = {};
  for (const { intent } of active) for (const [facet, value] of Object.entries(intent.facets) as [Facet, number][]) facets[facet] = Math.max(facets[facet] ?? 1, value);
  const pair = COMPARE.map((pattern) => pattern.exec(text)).find(Boolean);
  // Si solo se escribió «móvil» o «tamaños», eso es lo que se busca: ya no sobra.
  const isOnlyOptional = words.every((word) => optional.has(stem(word)));
  return {
    isMobile,
    isQuestion: QUESTION.test(text) || /\?\s*$/.test(query) || query.trim().split(/\s+/).length >= PHRASE_WORDS,
    compare: pair ? [pair[1], pair[2]] : undefined,
    optional: isOnlyOptional ? new Set() : optional,
    facets,
  };
}
