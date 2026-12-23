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
  /** La pieza de la app y su muestra (`nativeScenes.json`). Sin muestra, la pieza entera; sin pieza, solo la frase. */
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
  "fluid-highlight": [{ label: "Lo pulsado", text: "No hay cursor que seguir: el teléfono resalta la fila que se pulsa.", piece: "list-item", scene: "tipos.clickable" }],
  tilt: [{ label: "La tarjeta, quieta", text: "La tarjeta no se inclina: no hay cursor que seguir.", piece: "card", scene: "casos.link" }],
  command: [{ label: "La lupa", text: "Se busca desde la lupa, que abre una pantalla entera.", piece: "global-search", scene: "tipos.trigger" }],
  "button-group": [{ label: "Elegir una", text: "Para elegir, un control segmentado a lo ancho.", piece: "segmented-control", scene: "casos.views" }],
  "dual-date-range-picker": [{ label: "Un solo campo", text: "Un campo a lo ancho que abre las dos fechas en una hoja.", piece: "date-range-picker", scene: "tipos.range" }],
  "upload-zone": [{ label: "El botón", text: "Un botón abre la cámara o los archivos: no se arrastra nada.", piece: "file-upload", scene: "casos.single" }],
  "app-sidebar": [{ label: "Las pestañas", text: "Los módulos van en las pestañas de abajo.", piece: "thema-mobile-tab-bar", scene: "casos.basic" }],
  "sidebar-icon-rail": [{ label: "Las pestañas", text: "Los módulos van en las pestañas de abajo.", piece: "thema-mobile-tab-bar", scene: "casos.basic" }],
  "workspace-menu": [{ label: "La cuenta", text: "La cuenta tiene su propia pantalla.", piece: "account-menu", scene: "casos.default" }],
  echart: [{ label: "La gráfica de la app", text: "La gráfica la dibuja la app: toca o arrastra para leer un punto.", piece: "area-chart", scene: "tipos.daily" }],
  table: [{ label: "La lista", text: "La tabla se lee como lista: cada fila trae lo que importa.", piece: "data-list-block", scene: "tipos.read-only" }],
  "metric-summary": [{ label: "Las cifras, en su bloque", text: "La app aún no tiene la línea: las cifras van en su bloque, encima de la lista.", piece: "metric-row", scene: "ejemplos.open" }],
  "dashboard-parts": [{ label: "Las pestañas", text: "La app aún no tiene tableros: un tema a la vez se arma con las pestañas.", piece: "thema-tabs", scene: "tipos.view" }],
  pagination: [{ label: "La lista que sigue", text: "La lista pide más al llegar al final.", piece: "data-list-block", scene: "casos.server" }],
  slider: [{ label: "La cifra", text: "El dedo tapa el valor y no acierta el número: se sube, se baja o se escribe.", piece: "number-field", scene: "tipos.percent" }],
  "range-slider": [{ label: "Los tramos", text: "Dos manijas juntas no se aciertan con el pulgar: se elige un tramo ya hecho.", piece: "segmented-control", scene: "casos.periods" }],
  "condition-builder": [{ label: "Los filtros", text: "Las condiciones se arman en la web; en el teléfono se filtra desde una hoja.", piece: "filter-panel", scene: "tipos.button" }],
  "thema-logo": [{ label: "El logo de hoy", text: "Es el isotipo antiguo: la app lleva el logo de Barberlytics.", piece: "barberlytics-logo", scene: "tipos.barberlytics-logo-wordmark" }],
  "scroll-area": [{ label: "El scroll del sistema", text: "No va: el teléfono ya trae su desplazamiento, con su rebote y su barra." }],
  "month-picker": [{ label: "El mes, con flechas", text: "Se pasa de un mes a otro con las flechas: una rejilla de doce meses no hace falta.", piece: "period-navigator", scene: "tipos.month" }],
  "quarter-selector": [{ label: "Los periodos", text: "El trimestre es una opción más del control de periodos.", piece: "segmented-control", scene: "casos.periods" }],
  "event-calendar": [{ label: "La agenda del día", text: "Un mes con citas no se lee en un teléfono: se ve el día.", piece: "resource-day-grid", scene: "tipos.team" }],
  breadcrumbs: [{ label: "La cabecera de la pantalla", text: "Arriba va el título y se vuelve con «Atrás»: la ruta entera no cabe.", piece: "screen-header" }],
  "thema-product-header": [{ label: "La cabecera de la pantalla", text: "Arriba van «Atrás», el título y un menú: nada más.", piece: "screen-header" }],
  header: [{ label: "La cabecera de la pantalla", text: "Arriba van «Atrás», el título y un menú: nada más.", piece: "screen-header" }],
  scrollspy: [{ label: "Las pestañas", text: "No hay sitio para un índice al lado: las secciones van en pestañas.", piece: "thema-tabs", scene: "casos.view" }],
  "guided-tour": [{ label: "La pregunta, en su momento", text: "Un recorrido largo se salta: se pregunta una cosa, cuando toca.", piece: "feedback-campaign", scene: "casos.no-tour" }],
  "comments-panel": [{ label: "Contar algo", text: "La revisión sobre la pantalla se hace en la web; desde el teléfono se envía un comentario.", piece: "feedback-dialog", scene: "casos.menu" }],
  "comments-toggle": [{ label: "Contar algo", text: "La revisión sobre la pantalla se hace en la web; desde el teléfono se envía un comentario.", piece: "feedback-dialog", scene: "casos.menu" }],
  "comment-layer": [{ label: "Contar algo", text: "La revisión sobre la pantalla se hace en la web; desde el teléfono se envía un comentario.", piece: "feedback-dialog", scene: "casos.menu" }],
  "table-config": [{ label: "La lista", text: "No hay columnas que ordenar u ocultar: cada fila ya trae lo que importa.", piece: "data-list-block", scene: "tipos.full" }],
  tree: [{ label: "Un nivel por pantalla", text: "Las ramas abiertas no caben: cada fila lleva a su nivel.", piece: "list-item", scene: "tipos.clickable" }],
  kanban: [{ label: "Una columna a la vez", text: "Las columnas no caben lado a lado: cada estado es una vista de la lista.", piece: "data-list-block", scene: "tipos.views" }],
  "import-csv-panel": [{ label: "En el computador", text: "No va: el archivo y sus columnas se revisan en la web, con la tabla entera a la vista." }],
  "heatmap-matrix": [{ label: "El mapa del día y la hora", text: "Una tabla ancha se corta: el mapa cabe entero y se toca para leer el dato.", piece: "heatmap-chart", scene: "tipos.auto" }],
  "heatmap-explorer": [{ label: "El mapa del día y la hora", text: "Explorar cruces es de escritorio: el mapa cabe entero y se toca para leer el dato.", piece: "heatmap-chart", scene: "casos.activity" }],
  "ai-agent-drawer": [{ label: "El chat", text: "No hay panel al lado: el chat es su propia pantalla.", piece: "chat-screen", scene: "tipos.conversation" }],
  "agent-view": [{ label: "El chat", text: "No hay panel al lado: el chat es su propia pantalla.", piece: "chat-screen", scene: "tipos.conversation" }],
  "rail-settings-menu": [{ label: "La barra, abajo", text: "La barra tiene un solo sitio, abajo: no hay nada que ajustar.", piece: "action-rail-shell", scene: "tipos.screen" }],
  "rail-drag-handle": [{ label: "La barra, abajo", text: "La barra no se arrastra: siempre está abajo, donde llega el pulgar.", piece: "action-rail-shell", scene: "tipos.screen" }],
  resizable: [{ label: "Una pantalla a la vez", text: "Dos paneles no caben: la fila abre el detalle en su pantalla.", piece: "list-item", scene: "tipos.clickable" }],
  "hair-canvas": [{ label: "El vapor", text: "El cabello es de la portada en la web: en la app el fondo es el vapor.", piece: "vapor", scene: "casos.page" }],
  "cut-line": [{ label: "La línea", text: "El corte es de la landing: en la app separa una línea.", piece: "separator", scene: "casos.section" }],
  "logo-growth": [{ label: "El logo, al cargar", text: "La animación grande es de la web: en la app el logo late mientras carga.", piece: "logo-motion", scene: "casos.loading-screen" }],
  "barber-piece": [{ label: "El dibujo", text: "Los objetos animados son de la landing: en la app van dibujados y quietos.", piece: "barber-glyph", scene: "casos.razor-corner" }],
  "barber-scene": [{ label: "El dibujo", text: "Las escenas son de la doc: en la app va un solo dibujo.", piece: "barber-glyph", scene: "casos.comb" }],
  "barber-pole": [{ label: "Solo en la landing", text: "No va: el poste es de la landing. En una pantalla de trabajo distrae." }],
  "pole-ring": [{ label: "Solo en la landing", text: "No va: la rueda es de la landing. En una pantalla de trabajo distrae." }],
  marquee: [{ label: "Solo en la landing", text: "No va: un texto que se mueve solo no se alcanza a leer en el teléfono." }],
  "rotating-seal": [{ label: "Solo en la landing", text: "No va: el sello es de la landing. En una pantalla de trabajo distrae." }],
  foil: [{ label: "Solo en la landing", text: "No va: la lámina es de los titulares de la landing." }],
};

/** Las que ni existen en el teléfono ni nada las reemplaza (regla 1, «No va»): se dice por qué y nada más. */
export const NOT_IN_PHONE: ReadonlySet<string> = new Set(["scroll-area", "import-csv-panel", "barber-pole", "pole-ring", "marquee", "rotating-seal", "foil"]);

/** Las que en la app son otra pieza (`absorbedBy`): por qué, en una línea. */
export const REPLACED_WHY: Readonly<Record<string, string>> = {
  "admin-shell": "El menú lateral no cabe: los módulos van en las pestañas de abajo.",
  "app-header": "La cabecera es la de la pantalla: «Atrás», el título y un menú.",
  "page-shell": "La pantalla ya pone el margen, el scroll y el sitio del teclado.",
  "side-panel-shell": "Un panel al lado no cabe: es una pantalla con «Atrás».",
  "drawer-shell": "El cajón sube desde abajo y se cierra deslizando.",
  "modal-shell": "Una ventana centrada queda lejos del pulgar: sube una hoja.",
  dialog: "Una ventana centrada queda lejos del pulgar: sube una hoja.",
  sheet: "Siempre sale de abajo, donde está el pulgar.",
  "confirm-action-popover": "Un globo pequeño se toca sin querer: confirma la alerta del sistema.",
  "company-menu": "Se cambia de sucursal desde la pantalla de la cuenta.",
  "tabs-nav": "Dos o tres vistas van en un control a lo ancho.",
  sonner: "El aviso baja desde arriba, lejos del teclado y de las pestañas.",
  "empty-state-action-button": "Es el botón de siempre, con su blanco de 44.",
  "selectable-card": "Es la misma tarjeta que se elige, con la fila entera como blanco.",
  "status-badge-animated": "Es la insignia de estado: el cambio entra con un fundido.",
  "input-group": "El campo ya trae sitio para el icono, el prefijo y el botón.",
  calendar: "El mes lo dibuja el sistema dentro del campo de fecha.",
  "date-filter-bar": "Las fechas y sus atajos van en una sola hoja.",
  "period-selector": "Los periodos son atajos dentro de la hoja de fechas.",
  "donut-chart": "Es la dona con su lista al lado: los nombres se leen sin tocar.",
  "kpi-card": "Es la tarjeta de métrica, a lo ancho.",
  "line-chart": "Es la misma gráfica de área: se arrastra el dedo para leer un punto.",
  "drawer-action-rail": "Las acciones van en el pie, que sube con el teclado.",
  "rail-overflow-menu": "Lo demás se abre desde el menú de tres puntos.",
  "thema-carousel": "Es el carrusel que se desliza con el dedo.",
  "activity-dropdown": "Se despliega en su sitio: un panel flotante taparía la pantalla.",
  "ai-loader": "La espera de la IA dice en qué va.",
  "chat-panel": "No hay panel al lado: el chat es su propia pantalla.",
  "feedback-launcher": "No hay botón flotante: la pregunta llega en su momento.",
  reveal: "Al bajar una lista larga nada aparece de golpe: solo entra lo primero.",
};

/** Lo que el comparador y la vista «Móvil» ponen del lado de la app; `undefined` si la pieza sí está en la app. */
export function standInsFor(info: MobileInfo | undefined): readonly AppStandIn[] | undefined {
  if (!info || info.native || info.absorbedBy) return undefined;
  return APP_STAND_INS[info.id] ?? [{ label: "En la app", text: notInAppText(info) ?? "" }];
}

/** La pieza de la app que hace el papel de esta: la que la absorbe o la primera de sus reemplazos. */
export const replacementId = (info: MobileInfo | undefined): string | undefined =>
  info?.native ? undefined : (info?.absorbedBy ?? standInsFor(info)?.find(({ piece }) => piece)?.piece);
