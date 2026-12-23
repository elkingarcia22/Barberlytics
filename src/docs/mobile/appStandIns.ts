import { isBrowserOnly, notInAppText, type MobileInfo } from "./mobilePlatform";

/**
 * Qué se ve en el teléfono cuando la pieza no existe allí: la muestra real de la app que hace su papel. Sin esto,
 * la ficha diría que no está y no qué usar en su lugar.
 */
export interface AppStandIn {
  /** El caso. */
  label: string;
  /** Qué pasa en el teléfono, en una frase. */
  text: string;
  /** La muestra de la app (`nativeScenes.json`). Sin ella, solo la frase. */
  piece?: string;
  scene?: string;
}

export const APP_STAND_INS: Readonly<Record<string, readonly AppStandIn[]>> = {
  tooltip: [
    { label: "La ayuda, escrita", text: "La ayuda va escrita debajo del campo: siempre a la vista.", piece: "field", scene: "tipos.help" },
    { label: "El icono, con su nombre", text: "El nombre va debajo del icono, sin tocar nada.", piece: "rail-button", scene: "casos.tones" },
    { label: "La acción, en un botón", text: "Sin teclado no hay atajo: el botón dice lo que hace.", piece: "button", scene: "tipos.default" },
  ],
  "hover-card": [{ label: "El detalle, en una hoja", text: "Toca y el detalle sube en una hoja.", piece: "detail-drawer", scene: "casos.single" }],
  kbd: [{ label: "La acción, en un botón", text: "Sin teclado no hay atajo: la acción es un botón a la vista.", piece: "button", scene: "tipos.default" }],
  "truncation-tooltip": [{ label: "El texto, entero", text: "El texto pasa a la línea siguiente: no hay que descubrir lo cortado.", piece: "text", scene: "tipos.lead" }],
  "magic-card": [{ label: "La tarjeta que se toca", text: "Tócala: queda elegida con su marca, sin barrido de luz.", piece: "card-selection", scene: "casos.campaign" }],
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
  pagination: [{ label: "La lista que sigue", text: "La lista pide más al llegar al final.", piece: "data-list-block", scene: "casos.server" }],
};

/** Lo que cuenta la sección «En la app»; `undefined` si la pieza sí está en la app. */
export function standInsFor(info: MobileInfo | undefined): readonly AppStandIn[] | undefined {
  if (!isBrowserOnly(info)) return undefined;
  const own = APP_STAND_INS[info.id];
  if (own) return own;
  const reason = info.clase === "web" ? `${info.enLaApp.replaceAll("`", "").replace(/[.\s]*$/, "")}.` : (notInAppText(info) ?? "");
  return [{ label: "En la app", text: reason }];
}
