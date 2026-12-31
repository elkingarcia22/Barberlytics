import type { A11yCheck } from "../../dos/contrastKit";
import type { PageMobileNotes } from "../../../mobileNotes/types";

/**
 * Los patrones para pasar una pantalla de la web al teléfono. Es lo que se lee en la guía y lo que se copia para la IA.
 * `docs/movil/REGLAS.md` cuenta lo mismo para quien trabaja en el repo: una regla que cambia se cambia en los dos.
 */

/* ── Decidir ───────────────────────────────────────────────────────────────────────────── */

/** Las cuatro respuestas posibles, cada una con una pieza que la enseña. */
export const FATES: PageMobileNotes = {
  lead: "Cada pieza cae en una de cuatro respuestas, y su ficha dice cuál.",
  items: [
    { id: "igual", title: "Se usa igual", web: "Solo se lee: una insignia, un avatar, una cifra.", app: "La misma forma. Si la pieza se toca y quedó idéntica, desconfía: casi nunca es lo mejor para el dedo.", piece: "status-badge", scene: "tipos.active" },
    { id: "transforma", title: "Se transforma", web: "La lista se despliega bajo el campo.", app: "El mismo trabajo con otra forma: las opciones suben desde abajo y se tocan con el pulgar.", piece: "single-select", scene: "tipos.field" },
    { id: "reemplaza", title: "La reemplaza otra", web: "El paginador: números y flechas.", app: "Nadie pasa páginas con el dedo: la lista carga más al bajar.", piece: "pagination-shell", scene: "tipos.summary" },
    { id: "no-va", title: "No va", web: "El asa que cambia el ancho de dos paneles.", app: "No existe, y nada la reemplaza: en el teléfono hay un solo panel. Su ficha dice por qué.", webPiece: "resizable" },
  ],
};

/** Lo que nunca se lleva a la app, y qué va en su lugar. */
export const NOT_ON_PHONE: readonly { web: string; phone: string }[] = [
  { web: "Paginador", phone: "Una lista que carga al bajar" },
  { web: "Tabla de columnas", phone: "Filas: quién es, un dato y la cifra" },
  { web: "Migas", phone: "«Atrás» y el título" },
  { web: "Menú lateral", phone: "Pestañas abajo y «Más»" },
  { web: "Globo al pasar el puntero", phone: "El texto a la vista, o una hoja" },
  { web: "Menú de más de siete opciones", phone: "Una pantalla con buscador" },
  { web: "Ventana centrada con formulario", phone: "Una hoja completa" },
  { web: "Dos paneles lado a lado", phone: "Una pantalla y luego la otra" },
];

/* ── La pantalla ───────────────────────────────────────────────────────────────────────── */

export const HEADER_PATTERNS: PageMobileNotes = {
  lead: "«Atrás» si toca y el título entero. En las pestañas, también la lupa, la campana y la foto. Las acciones van debajo.",
  items: [
    { id: "principal", title: "La acción principal", web: "Un botón con texto, arriba a la derecha.", app: "En su icono, con color, al final de la fila de acciones. Una por pantalla.", piece: "compact-actions-row", scene: "tipos.screen", webPiece: "page-header", webScene: "tipos.actions" },
    { id: "secundarias", title: "Las demás acciones", web: "Botones al lado del principal o en la barra flotante.", app: "«⋮», al lado de la principal, abre una hoja por grupos: ver, hacer, ajustes. Si es una sola, va directa.", piece: "module-shell", scene: "casos.actions", webPiece: "action-rail-shell" },
    { id: "filtros", title: "Varios filtros", web: "Una fila de selectores.", app: "Un botón «Filtros» con su cifra, que abre una hoja con todos. Nunca apilados uno debajo de otro.", piece: "filter-panel", scene: "tipos.button", webPiece: "filter-bar" },
    { id: "buscar", title: "Buscar", web: "El campo siempre a la vista.", app: "Una lupa, o un campo que aparece con la lista.", piece: "search-field", scene: "estados.typed" },
    { id: "buscar-todo", title: "Buscar en toda la app", web: "La lupa del menú, o ⌘K.", app: "Una lupa junto a la foto, en la primera pantalla de cada pestaña. Donde la lista ya tiene su buscador, no va.", piece: "global-search" },
    { id: "personas", title: "Elegir a quién ver", web: "Un selector con varias personas.", app: "Una tira que se desliza. Si son muchas, una línea que abre la hoja.", piece: "chip", scene: "ejemplos.selectable", webPiece: "multi-select" },
    { id: "volver", title: "Volver", web: "Las migas.", app: "«Atrás», arriba a la izquierda, o deslizar desde el borde.", webPiece: "breadcrumbs" },
  ],
};

export const SPACE_PATTERNS: PageMobileNotes = {
  lead: "Un solo margen, los registros en tarjetas y las opciones en un bloque.",
  items: [
    { id: "margen", title: "Un margen de 16", web: "24 o más, según el ancho de la página.", app: "16 a cada lado, siempre. Título, texto, tarjetas, campos y listas empiezan en la misma línea.", stage: "espacio.margen" },
    { id: "lista", title: "Registros en tarjetas", web: "Una tabla.", app: "Cada cliente, cuenta o cita es una tarjeta: arriba quién es, a la derecha la cifra y al pie el estado.", piece: "data-list-block" },
    { id: "opciones", title: "Opciones en un bloque", web: "Filas dentro de una tarjeta.", app: "Menús, ajustes y selectores van juntos, con borde y una línea entre filas.", piece: "list-item", scene: "tipos.group" },
    { id: "fila", title: "Dentro de la fila", web: "La altura la da la tabla.", app: "16 a los lados y 12 entre partes. La línea empieza donde empieza el texto.", stage: "espacio.filas" },
    { id: "sangre", title: "Lo que llega al borde", web: "Casi nada: la página tiene su marco.", app: "Solo lo que se desliza de lado, la rejilla de la agenda y las portadas. Empieza en 16 y sale por el borde.", piece: "day-strip", scene: "tipos.default" },
  ],
};

export const ACTION_PATTERNS: PageMobileNotes = {
  lead: "El sitio de la acción depende de lo que la persona está haciendo.",
  items: [
    { id: "pantalla", title: "Mirando una pantalla", web: "El botón de la cabecera.", app: "La última de la fila, a la derecha, encima de la lista. En la agenda, que llena la pantalla, un botón redondo abajo.", piece: "compact-actions-row", scene: "tipos.screen", webPiece: "page-header", webScene: "tipos.actions" },
    { id: "tarea", title: "Llenando algo", web: "Al final de la ventana, a la derecha.", app: "En el pie de la hoja, a lo ancho y con lo que va a pasar escrito. Sube con el teclado.", piece: "keyboard-footer", webPiece: "action-footer" },
    { id: "seleccion", title: "Con filas elegidas", web: "La barra flotante cambia sus acciones.", app: "Una barra abajo con la cifra y hasta tres acciones. La fila de la pantalla se va.", piece: "action-rail-shell", scene: "tipos.selection" },
  ],
};

/** El caso completo: a dónde va cada control de la cabecera del calendario de la web. */
export const AGENDA_SPLIT: readonly { id: string; title: string; note: string; items: readonly string[] }[] = [
  { id: "vista", title: "Se queda a la vista", note: "Lo que se usa entre un cliente y otro.", items: ["El día, que abre el calendario", "La tira de barberos", "Agendar, en el botón redondo"] },
  { id: "hoja", title: "Va en «⋮»", note: "Se usa alguna vez al día.", items: ["Día, lista del día, semana o mes", "Filtros y ausencias", "El asistente del día", "Buscar una cita", "Bloquear un rato", "Ajustes de la agenda"] },
  { id: "gesto", title: "Se hace con el dedo", note: "Siempre hay también un botón.", items: ["Deslizar para cambiar de día", "Jalar para actualizar", "Mantener para mover una cita"] },
];

/* ── Hojas ─────────────────────────────────────────────────────────────────────────────── */

export const SHEET_PATTERNS: PageMobileNotes = {
  lead: "Seis necesidades y qué se abre en cada una.",
  items: [
    { id: "confirmar", title: "Confirmar algo que no se deshace", web: "Un diálogo en el centro.", app: "Desde una pantalla, la alerta del sistema. Desde una hoja, la pregunta sale en su pie.", piece: "confirm-dialog", scene: "casos.destructive" },
    { id: "accion", title: "Elegir una acción", web: "Un menú pegado a su botón.", app: "Una hoja de acciones.", piece: "action-sheet", webPiece: "dropdown-menu" },
    { id: "opcion", title: "Elegir de una lista", web: "Un desplegable, con buscador si es larga.", app: "Hasta siete opciones, una hoja corta. Desde ocho, una pantalla con buscador.", piece: "searchable-select", scene: "tipos.people" },
    { id: "dato", title: "Ver un dato rápido", web: "Un globo junto a lo que tocaste.", app: "Una hoja al alto de su contenido.", piece: "bottom-sheet", webPiece: "popover" },
    { id: "formulario", title: "Llenar un formulario", web: "Un cajón a la derecha.", app: "Una hoja completa: «Cancelar» arriba y un solo botón abajo.", piece: "form-drawer", scene: "tipos.drawer" },
    { id: "detalle", title: "Ver un detalle", web: "Un cajón sobre la lista.", app: "Una pantalla con «Atrás», no una hoja.", piece: "module-shell", scene: "tipos.record", webPiece: "detail-drawer" },
  ],
};

/** Dos movimientos que dicen cosas distintas, y la pregunta que no abre otra ventana. */
export const MOVE_PATTERNS: PageMobileNotes = {
  lead: "La dirección dice qué pasó: lo que sube es una tarea aparte; lo que entra de lado es seguir más adentro.",
  items: [
    { id: "nivel", title: "Seguir adentro: de lado", web: "La página del panel cambia en su sitio.", app: "Una ficha, una página de una hoja o su paso siguiente entran desde la derecha. «Atrás» las devuelve por donde vinieron.", piece: "panel-subpage", stage: "movimiento.pantallas" },
    { id: "tarea", title: "Una tarea aparte: desde abajo", web: "Un cajón o un modal.", app: "Crear, cobrar o editar sube desde abajo y se cierra hacia abajo, con «Cancelar» o deslizando.", piece: "form-drawer", scene: "tipos.drawer" },
    { id: "pregunta", title: "Preguntar desde una hoja", web: "Una alerta en el centro.", app: "La misma hoja pregunta en su pie y lo demás se atenúa. Nunca una ventana encima de otra.", piece: "action-sheet", webPiece: "confirm-dialog" },
  ],
};

/* ── Datos ─────────────────────────────────────────────────────────────────────────────── */

export const DATA_PATTERNS: PageMobileNotes = {
  lead: "Sin puntero no hay nada que descubrir: lo que se puede tocar se ve, y lo que importa está escrito.",
  items: [
    { id: "flecha", title: "Lo que se abre lleva flecha", web: "El fondo cambia al pasar el puntero.", app: "Una flecha al final de la fila o de la tarjeta. Sin flecha, solo se lee.", piece: "chart-legend", scene: "anatomia.pieza" },
    { id: "globo", title: "La explicación de una cifra", web: "Un globo al pasar por la «i».", app: "Se abre con un toque. Dentro de una fila que se toca manda la fila, y la explicación va en su detalle.", piece: "metric-card", scene: "anatomia.pieza" },
    { id: "cede", title: "Cuando no cabe todo", web: "El nombre al lado de su barra.", app: "Cede el dibujo, no el nombre: el nombre pasa encima y se lee entero.", piece: "bar-list", scene: "tipos.card" },
    { id: "reparto", title: "Un reparto de muchas partes", web: "La leyenda al lado del anillo, en dos columnas.", app: "La leyenda baja y va en una sola columna: una parte por fila, con su cifra a la derecha.", piece: "composition-donut", scene: "anatomia.pieza" },
  ],
};

/* ── Antes de entregar ─────────────────────────────────────────────────────────────────── */

export const READY_CHECKS: readonly A11yCheck[] = [
  { id: "anchos", title: "Cabe en los tres anchos", detail: "Nada se sale, se corta ni se tapa. Con la letra al 130 % tampoco.", code: "320 · 375 · 430" },
  { id: "cinco", title: "Cinco controles, como mucho, antes del contenido", detail: "Sin contar los chips de una tira. Lo que sobre va en «⋮».", code: "ModuleScreen" },
  { id: "uno", title: "Un solo botón principal", detail: "El de la fila en una pantalla; el del pie en una hoja. Nunca los dos.", code: "ScreenActionsRow" },
  { id: "dedo", title: "Todo se toca con 44", detail: "Y nada importante depende de un gesto escondido.", code: "hitSlop" },
  { id: "linea", title: "Todo empieza en la misma línea", detail: "Pasa una regla por el margen: título, tarjetas y listas la tocan.", code: "16" },
  { id: "modos", title: "Se vio en claro y en oscuro", detail: "Los dos, con datos de verdad y con la lista vacía.", code: "useVahoTheme" },
];

/* ── Cómo se escribe una pieza ─────────────────────────────────────────────────────────── */

export const PIECE_CONTRACT: readonly A11yCheck[] = [
  { id: "cambio", title: "Avisa con el mismo nombre", detail: "Toda pieza con un valor avisa con `onValueChange`. Las que se encienden y se apagan, con `onCheckedChange`.", code: "onValueChange" },
  { id: "vacio", title: "Vacío es `null`", detail: "En lo que se elige. Solo llega si la pieza se puede vaciar. Un campo de texto vacío sigue siendo «».", code: "null" },
  { id: "nombre", title: "Un solo nombre para el lector", detail: "`aria-label`, igual que en la web. Un botón de solo icono no compila sin él.", code: "aria-label" },
  { id: "detalle", title: "En una gráfica, tocar una parte la abre", detail: "Siempre con `onItemPress`: una fila, un tramo o una porción.", code: "onItemPress" },
  { id: "lectura", title: "Solo lectura no es apagado", detail: "El dato se ve entero y el lector dice «Solo lectura». Se pone en el `Field` y el control lo hereda.", code: "readOnly" },
  { id: "estados", title: "Los mismos estados en toda gráfica", detail: "Cargando, error con «Intentar de nuevo», vacío y cifras guardadas. La pantalla no los dibuja.", code: "loading · error · staleLabel" },
];

/** Todos los temas con pieza viva; la prueba comprueba que cada una exista. */
export const MOVIL_NOTES: readonly PageMobileNotes[] = [FATES, HEADER_PATTERNS, SPACE_PATTERNS, ACTION_PATTERNS, SHEET_PATTERNS, MOVE_PATTERNS, DATA_PATTERNS];

const lines = (notes: PageMobileNotes) => notes.items.map((item) => `- ${item.title}. Web: ${item.web} Teléfono: ${item.app}`).join("\n");

export const MOVIL_SUMMARY = `De la web al teléfono (app y web por debajo de 1024 px)
El teléfono no es la web más angosta: una pantalla responde a una pregunta y ofrece una acción. Lo demás está a un toque.

¿Esta pieza tiene sentido en un teléfono?
${lines(FATES)}
No van: ${NOT_ON_PHONE.map((item) => `${item.web.toLowerCase()} → ${item.phone.toLowerCase()}`).join("; ")}.

Cabecera
${lines(HEADER_PATTERNS)}

Espacio y listas
${lines(SPACE_PATTERNS)}

Acción principal
${lines(ACTION_PATTERNS)}

Clipper: pestaña del centro del menú de abajo, para todos los roles. No va en la cabecera ni flotando. En la app instalada no sale hasta que esté conectado. Máximo cinco pestañas.

Hojas y ventanas
${lines(SHEET_PATTERNS)}
Un solo botón principal por hoja. Nunca una hoja sobre otra: el segundo paso reemplaza al primero. Solo la hoja de acciones sale encima.

Cómo entra
${lines(MOVE_PATTERNS)}
Lo que se llena es una hoja; lo que se mira, una pantalla. Los avisos van en el cuerpo, no en el pie. En un formulario se ven todas las opciones y nada se arrastra con precisión.
En una fila, el nombre ocupa hasta dos líneas y la insignia baja.
El «atrás» del teléfono sube un paso cada vez, y no cierra nada mientras se guarda.

Datos y gráficas
${lines(DATA_PATTERNS)}
Con el dedo no salen atajos de teclado ni instrucciones de puntero: «Toca para elegir», no «arrastra aquí».
Cancelar no deshace lo que la persona ya había elegido: las filas marcadas siguen marcadas.

Antes de entregar
${READY_CHECKS.map((check) => `- ${check.title}. ${check.detail}`).join("\n")}`;
