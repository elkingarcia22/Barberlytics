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
  lead: "«Atrás» si toca, el título entero y un «⋯». Todo lo demás está a un toque.",
  items: [
    { id: "principal", title: "La acción principal", web: "Un botón con texto, arriba a la derecha.", app: "Un botón redondo abajo a la derecha, donde llega el pulgar. Uno por pantalla.", piece: "action-fab", scene: "tipos.primary", webPiece: "page-header", webScene: "tipos.actions" },
    { id: "secundarias", title: "Las demás acciones", web: "Botones al lado del principal o en la barra flotante.", app: "El «⋯» abre una hoja por grupos: ver, hacer, ajustes. Lo peligroso, al final.", piece: "module-shell", scene: "casos.actions", webPiece: "action-rail-shell" },
    { id: "filtros", title: "Varios filtros", web: "Una fila de selectores.", app: "Un botón «Filtros» con su cifra, que abre una hoja con todos. Nunca apilados uno debajo de otro.", piece: "filter-panel", scene: "tipos.button", webPiece: "filter-bar" },
    { id: "buscar", title: "Buscar", web: "El campo siempre a la vista.", app: "Una lupa, o un campo que aparece con la lista.", piece: "search-field", scene: "estados.typed" },
    { id: "personas", title: "Elegir a quién ver", web: "Un selector con varias personas.", app: "Una tira que se desliza. Si son muchas, una línea que abre la hoja.", piece: "chip", scene: "ejemplos.selectable", webPiece: "multi-select" },
    { id: "volver", title: "Volver", web: "Las migas.", app: "«Atrás», arriba a la izquierda, o deslizar desde el borde.", webPiece: "breadcrumbs" },
  ],
};

export const SPACE_PATTERNS: PageMobileNotes = {
  lead: "Un solo margen y una sola forma de lista en toda la app.",
  items: [
    { id: "margen", title: "Un margen de 16", web: "24 o más, según el ancho de la página.", app: "16 a cada lado, siempre. Título, texto, tarjetas, campos y listas empiezan en la misma línea.", stage: "espacio.margen" },
    { id: "lista", title: "Una sola forma de lista", web: "Tabla o filas dentro de una tarjeta.", app: "Un bloque con margen de 16, borde, esquinas `2xl` y una línea entre filas. Igual para tres filas que para trescientas.", piece: "list-item", scene: "tipos.group" },
    { id: "fila", title: "Dentro de la fila", web: "La altura la da la tabla.", app: "16 a los lados y 12 entre partes. La línea empieza donde empieza el texto.", stage: "espacio.filas" },
    { id: "sangre", title: "Lo que llega al borde", web: "Casi nada: la página tiene su marco.", app: "Solo lo que se desliza de lado, la rejilla de la agenda y las portadas. Empieza en 16 y sale por el borde.", piece: "day-strip", scene: "tipos.default" },
  ],
};

export const ACTION_PATTERNS: PageMobileNotes = {
  lead: "El sitio de la acción depende de lo que la persona está haciendo.",
  items: [
    { id: "pantalla", title: "Mirando una pantalla", web: "El botón de la cabecera.", app: "El botón redondo. La última fila de la lista siempre se puede leer: el contenido le deja su alto.", piece: "action-fab", scene: "tipos.primary", webPiece: "page-header", webScene: "tipos.actions" },
    { id: "tarea", title: "Llenando algo", web: "Al final de la ventana, a la derecha.", app: "En el pie de la hoja, a lo ancho y con lo que va a pasar escrito. Sube con el teclado.", piece: "keyboard-footer", webPiece: "action-footer" },
    { id: "seleccion", title: "Con filas elegidas", web: "La barra flotante cambia sus acciones.", app: "Una barra abajo con la cifra y hasta tres acciones. El botón redondo se esconde.", piece: "action-rail-shell", scene: "tipos.selection" },
  ],
};

/** El caso completo: a dónde va cada control de la cabecera del calendario de la web. */
export const AGENDA_SPLIT: readonly { id: string; title: string; note: string; items: readonly string[] }[] = [
  { id: "vista", title: "Se queda a la vista", note: "Lo que se usa entre un cliente y otro.", items: ["El día, que abre el calendario", "La tira de barberos", "Agendar, en el botón redondo"] },
  { id: "hoja", title: "Va en el «⋯»", note: "Se usa alguna vez al día.", items: ["Día, lista del día, semana o mes", "Filtros y ausencias", "Buscar una cita", "Bloquear un rato", "Ajustes de la agenda"] },
  { id: "gesto", title: "Se hace con el dedo", note: "Siempre hay también un botón.", items: ["Deslizar para cambiar de día", "Jalar para actualizar", "Mantener para mover una cita"] },
];

/* ── Hojas ─────────────────────────────────────────────────────────────────────────────── */

export const SHEET_PATTERNS: PageMobileNotes = {
  lead: "Seis necesidades y qué se abre en cada una.",
  items: [
    { id: "confirmar", title: "Confirmar algo que no se deshace", web: "Un diálogo en el centro.", app: "La alerta del sistema: una pregunta y dos botones.", piece: "confirm-dialog", scene: "casos.destructive" },
    { id: "accion", title: "Elegir una acción", web: "Un menú pegado a su botón.", app: "Una hoja de acciones.", piece: "action-sheet", webPiece: "dropdown-menu" },
    { id: "opcion", title: "Elegir de una lista", web: "Un desplegable, con buscador si es larga.", app: "Hasta siete opciones, una hoja corta. Desde ocho, una pantalla con buscador.", piece: "searchable-select", scene: "tipos.people" },
    { id: "dato", title: "Ver un dato rápido", web: "Un globo junto a lo que tocaste.", app: "Una hoja al alto de su contenido.", piece: "bottom-sheet", webPiece: "popover" },
    { id: "formulario", title: "Llenar un formulario", web: "Un cajón a la derecha.", app: "Una hoja completa: «Cancelar» arriba y un solo botón abajo.", piece: "form-drawer", scene: "tipos.drawer" },
    { id: "detalle", title: "Ver un detalle", web: "Un cajón sobre la lista.", app: "Una pantalla con «Atrás», no una hoja.", piece: "module-shell", scene: "tipos.record", webPiece: "detail-drawer" },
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
  { id: "cinco", title: "Cinco controles, como mucho, antes del contenido", detail: "Sin contar los chips de una tira. Lo que sobre va al «⋯».", code: "ModuleScreen" },
  { id: "uno", title: "Un solo botón principal", detail: "El redondo en una pantalla; el del pie en una hoja. Nunca los dos.", code: "ActionFab" },
  { id: "dedo", title: "Todo se toca con 44", detail: "Y nada importante depende de un gesto escondido.", code: "hitSlop" },
  { id: "linea", title: "Todo empieza en la misma línea", detail: "Pasa una regla por el margen: título, tarjetas y listas la tocan.", code: "16" },
  { id: "modos", title: "Se vio en claro y en oscuro", detail: "Los dos, con datos de verdad y con la lista vacía.", code: "useVahoTheme" },
];

/** Todos los temas con pieza viva; la prueba comprueba que cada una exista. */
export const MOVIL_NOTES: readonly PageMobileNotes[] = [FATES, HEADER_PATTERNS, SPACE_PATTERNS, ACTION_PATTERNS, SHEET_PATTERNS, DATA_PATTERNS];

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

Clipper: pestaña del centro del menú de abajo, para todos los roles. No va en la cabecera ni flotando. Máximo cinco pestañas.

Hojas y ventanas
${lines(SHEET_PATTERNS)}
Un solo botón principal por hoja. Nunca una hoja sobre otra: el segundo paso reemplaza al primero. La hoja de acciones y la alerta sí salen encima.
Lo que se llena es una hoja; lo que se mira, una pantalla. Los avisos van en el cuerpo, no en el pie. En un formulario se ven todas las opciones y nada se arrastra con precisión.
En una fila, el nombre ocupa hasta dos líneas y la insignia baja.
El «atrás» del teléfono sube un paso cada vez, y no cierra nada mientras se guarda.

Datos y gráficas
${lines(DATA_PATTERNS)}
Con el dedo no salen atajos de teclado ni instrucciones de puntero: «Toca para elegir», no «arrastra aquí».
Cancelar no deshace lo que la persona ya había elegido: las filas marcadas siguen marcadas.

Antes de entregar
${READY_CHECKS.map((check) => `- ${check.title}. ${check.detail}`).join("\n")}`;
