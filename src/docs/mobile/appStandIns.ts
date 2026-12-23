import { notInAppText, type MobileInfo } from "./mobilePlatform";

/**
 * Qué se ve en el teléfono cuando la pieza no existe allí: la muestra real de la app que hace su papel. Sin esto,
 * el lado «App» del comparador enseñaría la pieza de la web con otra etiqueta (un «Pasa el cursor» donde no hay cursor).
 */
export interface AppStandIn {
  /** El caso, para la vista «Móvil». */
  label: string;
  /** Qué pasa en el teléfono, en una frase. */
  text: string;
  /** La muestra de la app (`nativeScenes.json`). Sin ella, solo la frase. */
  piece?: string;
  scene?: string;
  /** El ejemplo de la web con el que se compara. Sin él, la pieza entera. */
  example?: string;
}

export const APP_STAND_INS: Readonly<Record<string, readonly AppStandIn[]>> = {
  tooltip: [
    { label: "La ayuda, escrita", text: "La ayuda va escrita debajo del campo: siempre a la vista.", piece: "field", scene: "tipos.help" },
    { label: "El icono, con su nombre", text: "El nombre va debajo del icono, sin tocar nada.", piece: "rail-button", scene: "casos.tones", example: "icon-buttons" },
    { label: "La acción, en un botón", text: "Sin teclado no hay atajo: el botón dice lo que hace.", piece: "button", scene: "tipos.default", example: "shortcut" },
  ],
  "hover-card": [{ label: "El detalle, en una hoja", text: "Toca y el detalle sube en una hoja.", piece: "detail-drawer", scene: "casos.single" }],
  kbd: [{ label: "La acción, en un botón", text: "Sin teclado no hay atajo: la acción es un botón a la vista.", piece: "button", scene: "tipos.default" }],
  "truncation-tooltip": [{ label: "El texto, entero", text: "El texto pasa a la línea siguiente: no hay que descubrir lo cortado.", piece: "text", scene: "tipos.lead" }],
  "magic-card": [{ label: "La tarjeta que se toca", text: "La tarjeta responde al pulsarla, sin barrido de luz.", piece: "card", scene: "casos.link" }],
  "fluid-highlight": [{ label: "Lo pulsado", text: "No hay cursor que seguir: el teléfono resalta la fila que se pulsa." }],
  tilt: [{ label: "La tarjeta, quieta", text: "La tarjeta no se inclina: no hay cursor que seguir." }],
  command: [{ label: "La lupa", text: "Se busca desde la lupa, que abre una pantalla entera.", piece: "global-search", scene: "tipos.trigger" }],
  "button-group": [{ label: "Elegir una", text: "Para elegir, un control segmentado a lo ancho.", piece: "segmented-control", scene: "casos.views" }],
  "dual-date-range-picker": [{ label: "Un solo campo", text: "Un campo a lo ancho que abre las dos fechas en una hoja.", piece: "date-range-picker", scene: "tipos.range" }],
  "upload-zone": [{ label: "El botón", text: "Un botón abre la cámara o los archivos: no se arrastra nada.", piece: "file-upload", scene: "casos.single" }],
  "app-sidebar": [{ label: "Las pestañas", text: "Los módulos van en las pestañas de abajo.", piece: "thema-mobile-tab-bar", scene: "casos.basic" }],
  "sidebar-icon-rail": [{ label: "Las pestañas", text: "Los módulos van en las pestañas de abajo.", piece: "thema-mobile-tab-bar", scene: "casos.basic" }],
  "workspace-menu": [{ label: "La cuenta", text: "La cuenta tiene su propia pantalla.", piece: "account-menu", scene: "casos.default" }],
  echart: [{ label: "La gráfica de la app", text: "La gráfica la dibuja la app: toca o arrastra para leer un punto.", piece: "area-chart", scene: "tipos.daily" }],
  table: [{ label: "La lista", text: "La tabla se lee como lista: cada fila trae lo que importa.", piece: "data-list-block", scene: "tipos.read-only" }],
  "table-config": [{ label: "Los filtros", text: "No hay columnas que configurar: cada criterio y el orden están en «Filtros».", piece: "filter-panel", scene: "estados.open" }],
  "heatmap-explorer": [{ label: "El mapa de calor", text: "El mapa entero, a lo ancho: toca una celda y arriba dice cuál es y cuánto vale.", piece: "heatmap-chart", scene: "tipos.auto" }],
  "heatmap-matrix": [{ label: "El mapa de calor", text: "Sin niveles que desplegar: un mapa a lo ancho que se lee tocando.", piece: "heatmap-chart", scene: "tipos.auto" }],
  kanban: [{ label: "La lista con filtros", text: "Las columnas pasan a ser filtros: se ve un estado a la vez y la tarjeta se mueve desde su menú.", piece: "data-list-block", scene: "tipos.full" }],
  tree: [{ label: "Un nivel a la vez", text: "Cada nivel es una lista. Tocar una fila abre el siguiente.", piece: "list-item", scene: "tipos.group" }],
  resizable: [{ label: "Una detrás de otra", text: "No hay dos paneles: la lista ocupa la pantalla y el detalle se abre encima.", piece: "detail-drawer", scene: "casos.single" }],
  "import-csv-panel": [{ label: "Elegir el archivo", text: "Importar una tabla se hace en el computador. En la app se adjuntan archivos sueltos.", piece: "file-upload", scene: "casos.single" }],
  header: [{ label: "La cabecera de la pantalla", text: "El título y sus acciones van en la cabecera; buscar está en la lupa.", piece: "page-header", scene: "tipos.actions" }],
  "agent-view": [{ label: "Clipper", text: "La conversación ocupa la pantalla y se entra por la pestaña del centro.", piece: "chat-screen", scene: "tipos.conversation" }],
  "ai-agent-drawer": [{ label: "Clipper", text: "La conversación ocupa la pantalla y se entra por la pestaña del centro.", piece: "chat-screen", scene: "tipos.conversation" }],
  pagination: [{ label: "La lista que sigue", text: "La lista pide más al llegar al final.", piece: "data-list-block", scene: "casos.server" }],
};

/** Las que viven del cursor o del teclado: con el dedo no hay nada que enseñar de ellas. */
const POINTER_ONLY: ReadonlySet<string> = new Set(["tooltip", "hover-card", "kbd", "truncation-tooltip", "magic-card", "fluid-highlight", "tilt"]);

export const isPointerOnly = (id: string): boolean => POINTER_ONLY.has(id);

/** Lo que el comparador pone del lado de la app; `undefined` si la pieza sí está en la app. */
export function standInsFor(info: MobileInfo | undefined): readonly AppStandIn[] | undefined {
  if (!info || info.native || info.absorbedBy) return undefined;
  const own = APP_STAND_INS[info.id];
  if (own) return own;
  const reason = info.clase === "web" ? `En la app no existe. ${info.enLaApp.replace(/[.\s]*$/, "")}.` : (notInAppText(info) ?? "");
  return [{ label: "En la app", text: reason }];
}
