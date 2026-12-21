/**
 * Vaho en móvil · fase 1: la clasificación de cada pieza del catálogo.
 *
 * Una fila por pieza: [id, clase, ola, esfuerzo, apps, cómo es en móvil, depende de].
 * `npm run movil:matriz` la cruza con `ai-tools/catalog.json` y escribe `docs/movil/MATRIZ.md`;
 * falla si una pieza del catálogo no está aquí o si aquí sobra una que ya no existe.
 *
 * - clase: "igual" (misma pieza y props) · "transforma" (mismo propósito, otra forma) ·
 *   "nativa" (la pinta el sistema, Vaho la viste) · "web" (solo web) · "movil" (solo móvil, nueva).
 * - ola: A esqueleto · B primitivos · C formularios · D listas · E fechas y agenda · F datos y
 *   gráficas · G paneles y bloques · H IA y chat · I solo móvil · J atmósfera · "núcleo" (lógica
 *   compartida, fase 2) · "—" (no va a móvil).
 * - esfuerzo: S (horas) · M (un par de días) · L (una semana o más, con investigación larga).
 * - apps: b = app del barbero · d = app del dueño · c = app del cliente. Vacío: ninguna la pide aún.
 *
 * Es una primera pasada: la ficha de investigación de cada pieza (docs/movil/piezas/<id>.md) puede
 * cambiar su clase. Si cambia, se corrige aquí.
 */

/** @typedef {"igual" | "transforma" | "nativa" | "web" | "movil"} Clase */
/** @typedef {[id: string, clase: Clase, ola: string, esfuerzo: "S" | "M" | "L" | "", apps: string, nota: string, deps?: string[]]} Fila */

/** @type {readonly Fila[]} */
export const CLASIFICACION = [
  // ── action-rail ─────────────────────────────────────────────────────────────
  ["action-fab", "transforma", "G", "M", "bd", "Android: botón flotante de Material. iOS: la acción va en la barra de abajo", ["action-rail-shell"]],
  ["action-rail-shell", "transforma", "G", "L", "bd", "Barra sobre las pestañas (en iOS 26, el accesorio inferior). Conserva sus tres estados", ["bottom-sheet", "rail-button"]],
  ["confirm-action-popover", "transforma", "A", "S", "bd", "Alerta nativa o hoja de acciones, no un globo anclado", ["alert-dialog", "action-sheet"]],
  ["data-list-action-rail", "transforma", "G", "M", "bd", "La barra de abajo de una lista; al seleccionar, sus acciones sustituyen a las de la pantalla", ["action-rail-shell", "list-item"]],
  ["drawer-action-rail", "transforma", "G", "M", "bd", "Pie fijo de una pantalla de pasos, que sube con el teclado", ["keyboard-footer"]],
  ["rail-button", "transforma", "G", "S", "bd", "Botón de la barra con blanco de 44 pt / 48 dp y háptico ligero", ["button"]],
  ["rail-drag-handle", "web", "—", "", "", "En el teléfono la barra no se recoloca: su sitio es abajo"],
  ["rail-overflow-menu", "nativa", "G", "S", "bd", "Menú nativo detrás de «⋯»", ["dropdown-menu"]],
  ["rail-selection-chip", "transforma", "D", "S", "bd", "El título de la pantalla en modo selección («3 seleccionadas») con «Listo»", ["screen-header"]],
  ["rail-settings-menu", "web", "—", "", "", "La barra móvil no tiene ajustes de eje ni de ocultarse"],

  // ── ai ──────────────────────────────────────────────────────────────────────
  ["ai-agent-drawer", "transforma", "H", "L", "bd", "Hoja grande o pantalla completa; no hay columna al lado", ["bottom-sheet", "chat-thread"]],
  ["ai-analyzing-state", "igual", "H", "S", "bdc", "La misma espera de IA, con Reanimated"],
  ["ai-button", "igual", "B", "S", "bd", "Mismo botón de IA", ["button"]],
  ["ai-generated-badge", "transforma", "H", "S", "bd", "Sin tooltip: al tocar la chispa se explica en una hoja pequeña"],
  ["ai-insight-card", "igual", "H", "M", "bd", "Misma tarjeta, a ancho completo"],
  ["ai-loader", "igual", "H", "S", "bd", "Mismas tres formas"],
  ["ai-panel", "igual", "H", "M", "bd", "Mismo contenedor, a ancho completo"],
  ["ai-spark-glyph", "igual", "H", "S", "bdc", "Misma marca, animada con Reanimated"],
  ["chat-action-card", "igual", "H", "M", "bd", "Misma tarjeta de cambio propuesto"],
  ["chat-composer", "transforma", "H", "L", "bdc", "Teclado y dictado del sistema; Intro baja de línea y se envía con el botón", ["keyboard-footer"]],
  ["chat-panel", "transforma", "H", "M", "bd", "No hay panel lateral: es la pantalla del chat", ["chat-screen"]],
  ["chat-question-card", "igual", "H", "M", "bdc", "Se contesta tocando; sin atajos de número"],
  ["chat-screen", "transforma", "H", "L", "bdc", "La pantalla del chat con el teclado y el área segura resueltos", ["chat-thread", "chat-composer"]],
  ["chat-thread", "igual", "H", "M", "bdc", "Mismo hilo; copiar y editar con pulsación larga", ["row-context-menu"]],
  ["chat-voice-mode", "transforma", "H", "L", "bdc", "Micrófono, sesión de audio y voz del sistema; pantalla completa"],
  ["chip", "igual", "B", "S", "bdc", "Misma pastilla, con blanco táctil completo"],
  ["clipper-orb", "igual", "H", "M", "bdc", "El orbe en Skia/Reanimated"],
  ["save-indicator", "igual", "G", "S", "bd", "Mismo indicador; su estado «sin conexión» se enlaza con el aviso de sin conexión", ["offline-banner"]],

  // ── atmosphere ──────────────────────────────────────────────────────────────
  ["barber-glyph", "transforma", "J", "S", "", "Grafismo de fondo en Skia, solo en vacíos y portadas"],
  ["barber-piece", "web", "—", "", "", "Objetos animados de la landing y la doc"],
  ["barber-pole", "web", "—", "", "", "El poste se queda en la landing"],
  ["barber-scene", "web", "—", "", "", "Escenas de la doc"],
  ["cut-line", "web", "—", "", "", "Separador de landing"],
  ["enter", "transforma", "J", "S", "bdc", "Animación de entrada de Reanimated"],
  ["foil", "web", "—", "", "", "Lámina de titular de landing"],
  ["grain", "transforma", "J", "S", "bdc", "Grano en Skia, muy suave"],
  ["hair-burst", "transforma", "J", "M", "bdc", "Celebración con háptico de éxito", ["haptics"]],
  ["hair-canvas", "web", "—", "", "", "Portada de landing"],
  ["halo", "transforma", "J", "S", "bdc", "Halo en Skia detrás de la cabecera"],
  ["logo-growth", "web", "—", "", "", "Animación grande de marca"],
  ["logo-motion", "transforma", "J", "M", "bdc", "La pantalla de arranque animada"],
  ["marquee", "web", "—", "", "", "Ticker de landing"],
  ["pole-ring", "web", "—", "", "", "La rueda se queda en la landing"],
  ["reveal", "transforma", "J", "S", "bdc", "Entrada al aparecer en pantalla, con Reanimated"],
  ["rotating-seal", "web", "—", "", "", "El sello se queda en la landing"],
  ["tilt", "web", "—", "", "", "Sigue al puntero: no hay puntero"],
  ["vapor", "transforma", "J", "L", "bdc", "Shader en Skia, solo en portadas; se apaga con reducir movimiento"],
  ["vignette", "transforma", "J", "S", "bdc", "Viñeta en Skia"],

  // ── blocks ──────────────────────────────────────────────────────────────────
  ["action-footer", "transforma", "G", "M", "bd", "Pie fijo con la salida recomendada; las demás en hoja de acciones", ["action-sheet", "keyboard-footer"]],
  ["dashboard-section", "transforma", "F", "M", "d", "Una columna; cada gráfica a ancho completo", ["chart-card"]],
  ["data-list-block", "transforma", "D", "L", "bd", "Lista con búsqueda nativa, filtros en hoja y filas deslizables; sin columnas", ["list-item", "swipe-row", "filter-panel", "search-field", "pull-to-refresh"]],
  ["detail-drawer", "transforma", "F", "M", "bd", "Hoja con alturas: a media altura la cifra, completa el detalle", ["bottom-sheet"]],
  ["filter-tiles", "transforma", "D", "M", "bd", "Chips con su cifra en una fila con scroll horizontal", ["chip"]],
  ["form-drawer", "transforma", "C", "M", "bd", "Hoja o pantalla modal con el botón sobre el teclado", ["bottom-sheet", "keyboard-footer"]],
  ["metric-row", "transforma", "F", "S", "bd", "Rejilla de dos o carrusel horizontal", ["metric-card"]],
  ["module-shell", "transforma", "A", "L", "bd", "Pantalla de la pila con cabecera grande; las pestañas del módulo como control segmentado", ["screen-header", "thema-tabs"]],
  ["picker-field", "transforma", "C", "M", "bdc", "Fila que abre una pantalla de selección con búsqueda"],
  ["settings-drawer", "transforma", "G", "L", "d", "Pantallas de ajustes: lista agrupada como la de Ajustes del teléfono", ["settings"]],
  ["task-panel", "transforma", "G", "L", "bd", "Pantalla modal de pasos con un solo botón final", ["keyboard-footer"]],

  // ── charts ──────────────────────────────────────────────────────────────────
  ["area-chart", "transforma", "F", "M", "d", "Victory Native; tocar y arrastrar muestra el valor (no hay hover)", ["chart-card"]],
  ["bar-chart", "transforma", "F", "M", "bd", "Victory Native; tocar una barra la destaca", ["chart-card"]],
  ["bar-list", "igual", "F", "S", "bd", "Mismo ranking"],
  ["chart-card", "transforma", "F", "M", "bd", "Tarjeta a ancho completo; tocarla abre su detalle en hoja", ["detail-drawer", "chart-shell"]],
  ["chart-legend", "transforma", "F", "S", "bd", "Tocar destaca la parte (no pasar el cursor)"],
  ["chart-shell", "igual", "F", "M", "bd", "Mismos cuatro estados"],
  ["composition-donut", "igual", "F", "M", "d", "Mismo anillo, en SVG nativo"],
  ["distribution-bar", "igual", "F", "S", "bd", "Misma barra"],
  ["donut-chart", "transforma", "F", "M", "d", "Victory Native", ["chart-card"]],
  ["echart", "web", "—", "", "", "ECharts no corre nativo: sus usos pasan a Victory Native/Skia"],
  ["heatmap-chart", "transforma", "F", "L", "d", "Celdas grandes con scroll; tocar una celda dice su valor"],
  ["heatmap-explorer", "web", "—", "", "", "Exploración de escritorio"],
  ["heatmap-matrix", "web", "—", "", "", "Tabla jerárquica ancha"],
  ["kpi-card", "igual", "F", "S", "bd", "Misma tarjeta"],
  ["line-chart", "transforma", "F", "M", "bd", "Victory Native; tocar y arrastrar recorre la serie", ["chart-card"]],
  ["metric-card", "igual", "F", "S", "bd", "Misma tarjeta"],
  ["segment-donut", "igual", "F", "S", "bd", "Mismo anillo, en SVG nativo"],
  ["sparkline-chart", "igual", "F", "S", "bd", "Misma línea, en SVG nativo"],
  ["waffle-chart", "igual", "F", "S", "d", "Misma cuadrícula"],

  // ── comments ────────────────────────────────────────────────────────────────
  ["comment-layer", "web", "—", "", "", "Comentar sobre la pantalla es de la revisión en web"],
  ["comments-panel", "web", "—", "", "", "Revisión interna en web"],
  ["comments-toggle", "web", "—", "", "", "Revisión interna en web"],

  // ── data-display ────────────────────────────────────────────────────────────
  ["journey-loop", "transforma", "F", "L", "d", "El recorrido en vertical"],
  ["kanban", "transforma", "G", "L", "d", "Una columna por pantalla, deslizar entre columnas; mover con menú, no arrastrando"],
  ["list-item", "igual", "D", "M", "bdc", "La pieza base de toda lista móvil; blanco táctil de la fila entera"],
  ["progress-ring", "igual", "B", "S", "bdc", "Mismo anillo, en SVG nativo"],
  ["row-actions-menu", "nativa", "D", "S", "bd", "Menú nativo del botón «⋯» de la fila", ["dropdown-menu"]],
  ["row-context-menu", "nativa", "D", "M", "bd", "Pulsación larga con vista previa: el menú contextual del sistema", ["context-menu"]],
  ["sortable", "transforma", "D", "M", "d", "Reordenar con pulsación larga y háptico al soltar", ["haptics"]],
  ["status-badge", "igual", "B", "S", "bdc", "Mismo vocabulario de estado"],
  ["status-badge-animated", "igual", "B", "S", "bd", "La transición con Reanimated"],
  ["table-config", "web", "—", "", "", "En móvil no hay columnas que configurar"],
  ["table-header-controls", "transforma", "D", "S", "bd", "«Seleccionar» en la cabecera abre el modo selección de la lista", ["screen-header"]],
  ["table-shell", "transforma", "D", "M", "bd", "Sección de lista con título y su estado vacío", ["list-item"]],
  ["ticket-card", "igual", "G", "M", "c", "Misma entrada; puede ir a la billetera del teléfono más adelante"],
  ["timeline", "igual", "G", "M", "bdc", "Misma línea de tiempo"],
  ["tree", "transforma", "G", "M", "d", "Un nivel por pantalla, entrando con la pila"],

  // ── date ────────────────────────────────────────────────────────────────────
  ["date-filter-bar", "transforma", "E", "M", "d", "Chip con el periodo que abre una hoja con los modos"],
  ["date-picker", "nativa", "E", "M", "bdc", "Selector de fecha del sistema (Expo UI)"],
  ["date-range-picker", "transforma", "E", "L", "d", "Calendario a pantalla completa con inicio y fin", ["calendar"]],
  ["dual-date-range-picker", "web", "—", "", "", "Dos campos con calendario doble: de escritorio"],
  ["event-calendar", "transforma", "E", "L", "bd", "Agenda en lista por día y mes compacto arriba"],
  ["month-picker", "transforma", "E", "S", "d", "Rueda nativa de mes y año"],
  ["period-navigator", "transforma", "E", "M", "bd", "Deslizar entre periodos y control segmentado del grano", ["segmented-control"]],
  ["period-selector", "transforma", "E", "S", "bd", "Menú nativo con los periodos", ["dropdown-menu"]],
  ["period-stepper", "igual", "E", "S", "bd", "Mismas flechas, más deslizar"],
  ["quarter-selector", "igual", "E", "S", "d", "Mismos cuatro botones"],
  ["range-slider", "transforma", "C", "M", "d", "Dos pulgares grandes con háptico en cada paso", ["haptics"]],
  ["time-picker", "nativa", "E", "M", "bdc", "Selector de hora del sistema"],
  ["date-utils", "igual", "núcleo", "S", "bdc", "Funciones puras: se comparten tal cual"],

  // ── feedback ────────────────────────────────────────────────────────────────
  ["attention-center", "transforma", "G", "L", "bd", "Lista de temas; cada tema abre sus casos en una pantalla"],
  ["attention-strip", "igual", "G", "M", "bd", "Misma franja, con scroll horizontal si no cabe"],
  ["empty-state", "igual", "B", "S", "bdc", "Mismo vacío"],
  ["empty-state-action-button", "igual", "B", "S", "bdc", "Mismo botón"],
  ["screen-skeletons", "igual", "B", "M", "bdc", "Mismas siluetas, con las formas de las pantallas móviles"],
  ["spinner", "nativa", "B", "S", "bdc", "Indicador de actividad del sistema, en el tono de Vaho"],
  ["thema-toaster", "transforma", "B", "M", "bdc", "Aviso arriba, dentro del área segura, con háptico", ["haptics"]],

  // ── feedback-loop ───────────────────────────────────────────────────────────
  ["feedback-campaign", "transforma", "I", "L", "bd", "Pedir opinión dentro de la app, en el momento, sin recorridos largos"],
  ["feedback-dialog", "transforma", "I", "M", "bd", "Hoja con la captura de pantalla del sistema", ["bottom-sheet"]],
  ["feedback-launcher", "transforma", "I", "S", "bd", "Agitar el teléfono o una fila en «Más»: no hay botón flotante fijo"],
  ["guided-tour", "transforma", "I", "L", "bdc", "Bienvenida de pocas pantallas y avisos puntuales; nada de coachmarks encadenados"],

  // ── forms ───────────────────────────────────────────────────────────────────
  ["color-picker", "nativa", "C", "M", "d", "Selector de color del sistema en iOS; propio en Android"],
  ["condition-builder", "web", "—", "", "", "Armar filtros con condiciones es trabajo de escritorio"],
  ["field", "igual", "C", "M", "bdc", "Mismo envoltorio; el error se anuncia al lector de pantalla"],
  ["filter-bar", "transforma", "D", "M", "bd", "Búsqueda en la cabecera y chips debajo", ["search-field", "chip"]],
  ["filter-panel", "transforma", "D", "L", "bd", "Hoja «Filtros» con contador y «Ver N resultados»", ["bottom-sheet"]],
  ["form-section", "transforma", "C", "S", "bd", "Grupo de lista insertado, como en Ajustes"],
  ["input-otp", "igual", "C", "M", "bdc", "Autocompleta el código del SMS (oneTimeCode / SMS Retriever)"],
  ["multi-select", "transforma", "C", "M", "bd", "Pantalla de selección con casillas y búsqueda"],
  ["number-field", "transforma", "C", "S", "bd", "Teclado numérico; − y + grandes"],
  ["phone-input", "transforma", "C", "M", "bdc", "Teclado de teléfono, autocompletar y país en pantalla de selección"],
  ["rating", "igual", "C", "S", "c", "Mismas estrellas, más grandes, con háptico", ["haptics"]],
  ["searchable-select", "transforma", "C", "M", "bdc", "Pantalla de selección con búsqueda", ["search-field"]],
  ["settings", "transforma", "G", "M", "bd", "Lista agrupada con controles nativos (interruptor, menú)", ["switch"]],
  ["single-select", "transforma", "C", "M", "bdc", "Menú nativo si son pocas opciones; si no, pantalla de selección", ["dropdown-menu"]],

  // ── icons ───────────────────────────────────────────────────────────────────
  ["glass-icon", "igual", "B", "M", "bdc", "Misma ilustración, en SVG nativo"],
  ["thema-icon", "igual", "B", "S", "bdc", "Mismo registro concepto → icono, con el paquete de Hugeicons para React Native"],

  // ── layout ──────────────────────────────────────────────────────────────────
  ["account-menu", "transforma", "A", "M", "bd", "La foto en la cabecera abre la pantalla de cuenta (quién soy, sucursal, rol)"],
  ["admin-shell", "transforma", "A", "L", "bd", "Pestañas nativas + pila de pantallas; no hay menú lateral", ["thema-mobile-tab-bar", "screen-header"]],
  ["agent-view", "transforma", "H", "M", "bd", "La portada del agente como pantalla", ["chat-screen"]],
  ["app-header", "transforma", "A", "M", "bd", "La cabecera nativa de la pila: título, atrás y acciones", ["screen-header"]],
  ["app-sidebar", "web", "—", "", "", "Lo sustituyen las pestañas de abajo"],
  ["company-menu", "transforma", "A", "M", "d", "Cambiar de barbería o sucursal: hoja con la lista desde la cabecera", ["bottom-sheet"]],
  ["cover-hero", "transforma", "G", "M", "c", "Foto que se estira al tirar hacia abajo"],
  ["header", "web", "—", "", "", "Lo cubre la cabecera nativa"],
  ["info-card", "igual", "G", "S", "bdc", "Mismo bloque"],
  ["nav-row", "igual", "D", "S", "bdc", "Fila con flecha: la forma natural de navegar en el teléfono"],
  ["page-shell", "transforma", "A", "M", "bdc", "Scroll del sistema con área segura, teclado y deslizar para actualizar", ["pull-to-refresh"]],
  ["panel-box", "igual", "G", "S", "bd", "Misma caja"],
  ["panel-card", "igual", "G", "M", "bd", "Misma tarjeta teñida"],
  ["panel-question", "igual", "G", "S", "bd", "Misma pregunta"],
  ["panel-subpage", "transforma", "G", "M", "bd", "Entra en la pila con el «Atrás» del sistema y el gesto de volver"],
  ["process-center", "transforma", "I", "M", "d", "Avisos del sistema; lo largo (importaciones) como Live Activity", ["live-activity"]],
  ["resizable", "web", "—", "", "", "Paneles redimensionables: de escritorio"],
  ["sidebar-icon-rail", "web", "—", "", "", "Lo sustituyen las pestañas de abajo"],
  ["workspace-menu", "web", "—", "", "", "La cuenta vive en la pantalla de cuenta"],

  // ── media ───────────────────────────────────────────────────────────────────
  ["empty-gallery-state", "igual", "B", "S", "bd", "Mismo vacío"],
  ["gallery", "transforma", "G", "M", "bdc", "Rejilla de tres con visor a pantalla completa", ["media-preview"]],
  ["image-grid", "transforma", "G", "M", "bdc", "Rejilla de tres columnas, sin bento"],
  ["media-preview", "transforma", "G", "M", "bdc", "Visor con pellizco para acercar y deslizar para cerrar"],
  ["preview-card", "igual", "G", "S", "bd", "Misma tarjeta"],
  ["thema-carousel", "transforma", "G", "M", "c", "Paginador horizontal del sistema con puntos"],

  // ── navigation ──────────────────────────────────────────────────────────────
  ["breadcrumbs", "web", "—", "", "", "En el teléfono: el «Atrás» del sistema y el título"],
  ["global-search", "transforma", "D", "L", "bd", "Pantalla de búsqueda con la barra nativa", ["search-field"]],
  ["pagination-shell", "transforma", "D", "S", "bd", "Carga al llegar al final de la lista"],
  ["scrollspy", "web", "—", "", "", "Índice lateral de escritorio"],
  ["search-field", "nativa", "D", "M", "bdc", "Barra de búsqueda del sistema"],
  ["stepper", "transforma", "C", "S", "c", "Progreso compacto arriba («Paso 2 de 4»)"],
  ["tabs-nav", "transforma", "A", "S", "bd", "Control segmentado o pestañas superiores", ["segmented-control"]],
  ["thema-mobile-tab-bar", "nativa", "A", "M", "bdc", "Las pestañas de abajo del sistema (Expo Router Native Tabs)"],
  ["thema-product-header", "web", "—", "", "", "Cabecera de producto dentro de la plataforma web"],
  ["thema-tabs", "transforma", "A", "M", "bd", "Control segmentado nativo en iOS; pestañas superiores de Material en Android", ["segmented-control"]],

  // ── overlays ────────────────────────────────────────────────────────────────
  ["confirm-dialog", "nativa", "A", "S", "bdc", "Alerta del sistema con la voz de Vaho", ["alert-dialog"]],
  ["drawer-section", "igual", "G", "S", "bd", "Misma tarjeta"],
  ["drawer-shell", "transforma", "A", "L", "bdc", "Hoja con alturas o pantalla modal", ["bottom-sheet"]],
  ["modal-shell", "transforma", "A", "M", "bdc", "Hoja; pantalla completa si es un formulario largo", ["bottom-sheet"]],
  ["record-modal", "transforma", "G", "M", "bd", "Pantalla de detalle en la pila"],
  ["side-panel-shell", "transforma", "A", "M", "bd", "Pantalla en la pila: el panel de la cita es una pantalla"],
  ["template-catalog-drawer", "transforma", "G", "M", "d", "Pantalla de galería de plantillas"],
  ["truncation-tooltip", "web", "—", "", "", "En el teléfono el texto se envuelve o se abre el detalle"],

  // ── scheduling ──────────────────────────────────────────────────────────────
  ["day-strip", "igual", "E", "M", "bdc", "Ya pensada para el dedo"],
  ["month-occupancy-grid", "transforma", "E", "M", "bd", "Mes compacto; tocar un día abre su detalle"],
  ["resource-day-grid", "transforma", "E", "L", "bd", "Un barbero por página y deslizar entre barberos; el equipo, en vista resumida"],
  ["shift-week-compact", "transforma", "E", "M", "bd", "Una persona por fila con la semana en scroll horizontal"],
  ["time-slot-groups", "igual", "E", "S", "bdc", "Mismas franjas"],
  ["time-slot-picker", "igual", "E", "M", "bdc", "Mismo selector de día y hora", ["day-strip", "time-slot-groups"]],

  // ── selection ───────────────────────────────────────────────────────────────
  ["card-selection", "igual", "C", "S", "bdc", "Mismas tarjetas, en una columna"],
  ["checkbox-card-group", "igual", "C", "S", "bdc", "Mismas tarjetas, en una columna"],
  ["inline-list", "transforma", "G", "M", "bd", "Pantalla de selección en la pila"],
  ["option-tile", "igual", "C", "S", "bdc", "Mismo tile"],
  ["panel-field", "transforma", "G", "M", "bd", "Fila que abre su pantalla de selección", ["inline-list"]],
  ["radio-card-group", "igual", "C", "S", "bdc", "Mismas tarjetas"],
  ["segmented-control", "nativa", "C", "S", "bdc", "Control segmentado del sistema"],
  ["selectable-card", "igual", "C", "S", "bdc", "Misma tarjeta"],
  ["selectable-row", "igual", "C", "S", "bdc", "Misma fila"],
  ["select-mark", "igual", "C", "S", "bdc", "Misma marca"],
  ["template-tile", "igual", "G", "S", "d", "Misma ficha"],

  // ── typography ──────────────────────────────────────────────────────────────
  ["heading", "igual", "B", "S", "bdc", "Mismos niveles; crecen con la letra grande del sistema"],
  ["text", "igual", "B", "S", "bdc", "Mismos ejes; crecen con la letra grande del sistema"],

  // ── ui ──────────────────────────────────────────────────────────────────────
  ["accordion", "igual", "B", "M", "bdc", "Mismas secciones plegables"],
  ["activity-dropdown", "igual", "G", "M", "bd", "Misma tarjeta desplegable"],
  ["alert", "igual", "B", "S", "bdc", "Mismo aviso en línea"],
  ["alert-dialog", "nativa", "A", "S", "bdc", "Alerta del sistema (UIAlertController / AlertDialog)"],
  ["avatar", "igual", "B", "S", "bdc", "Mismo avatar"],
  ["badge", "igual", "B", "S", "bdc", "Misma etiqueta"],
  ["barberlytics-logo", "igual", "B", "S", "bdc", "Mismo logo en SVG nativo"],
  ["border-beam", "transforma", "J", "S", "bd", "Haz en Skia, con medida"],
  ["button", "igual", "B", "M", "bdc", "Mismas variantes; blanco de 44 pt / 48 dp, estado pulsado y háptico ligero", ["haptics"]],
  ["button-group", "igual", "B", "S", "bd", "Mismo grupo"],
  ["calendar", "transforma", "E", "M", "bdc", "Mes con días grandes, en una hoja"],
  ["card", "igual", "B", "S", "bdc", "Misma superficie"],
  ["carousel", "transforma", "G", "M", "c", "Paginador horizontal del sistema", ["thema-carousel"]],
  ["checkbox", "transforma", "C", "S", "bdc", "Casilla de 24 con blanco de 44; en Android, la de Material"],
  ["collapsible", "igual", "B", "S", "bdc", "Mismo desplegable"],
  ["command", "web", "—", "", "", "La paleta ⌘K: en el teléfono la búsqueda es una pantalla (global-search)"],
  ["context-menu", "nativa", "D", "M", "bd", "Menú contextual del sistema con pulsación larga"],
  ["dialog", "transforma", "A", "M", "bdc", "Hoja inferior", ["bottom-sheet"]],
  ["dropdown-menu", "nativa", "A", "M", "bdc", "Menú del sistema (UIMenu / DropdownMenu de Compose)"],
  ["fluid-highlight", "transforma", "B", "S", "bd", "El indicador que se desliza, con Reanimated"],
  ["hover-card", "web", "—", "", "", "No hay hover"],
  ["input", "igual", "C", "M", "bdc", "Mismo campo; tipo de teclado, autocompletar y «Siguiente» del teclado"],
  ["input-group", "igual", "C", "S", "bd", "Mismo campo con complementos"],
  ["kbd", "web", "—", "", "", "No hay atajos de teclado"],
  ["label", "igual", "C", "S", "bdc", "Misma etiqueta"],
  ["magic-card", "web", "—", "", "", "Su efecto es al pasar el cursor"],
  ["moving-border-beam", "transforma", "J", "S", "bd", "Haz de IA en Skia"],
  ["pagination", "transforma", "D", "S", "bd", "Carga al final de la lista", ["pagination-shell"]],
  ["popover", "transforma", "A", "M", "bd", "Hoja pequeña o menú; en iPad, globo real", ["bottom-sheet"]],
  ["progress", "igual", "B", "S", "bdc", "Misma barra"],
  ["radio-group", "transforma", "C", "S", "bdc", "Lista con marca de elegido en iOS; radio de Material en Android"],
  ["scroll-area", "web", "—", "", "", "El scroll es el del sistema"],
  ["select", "transforma", "C", "M", "bdc", "Menú del sistema o pantalla de selección", ["single-select"]],
  ["separator", "igual", "B", "S", "bdc", "Misma línea (hairline)"],
  ["sheet", "transforma", "A", "L", "bdc", "Es la hoja inferior con alturas", ["bottom-sheet"]],
  ["skeleton", "igual", "B", "S", "bdc", "Mismo marcador con el barrido compartido"],
  ["slider", "nativa", "C", "S", "bd", "Slider del sistema"],
  ["switch", "nativa", "C", "S", "bdc", "Interruptor del sistema"],
  ["table", "web", "—", "", "", "En el teléfono las tablas son listas"],
  ["tabs", "transforma", "A", "M", "bdc", "Control segmentado o pestañas superiores", ["thema-tabs"]],
  ["textarea", "igual", "C", "S", "bdc", "Mismo campo; crece con el texto"],
  ["thema-logo", "web", "—", "", "", "Isotipo antiguo (legacy)"],
  ["sonner", "transforma", "B", "M", "bdc", "Aviso arriba con háptico", ["thema-toaster"]],
  ["toggle", "igual", "C", "S", "bd", "Mismo botón de dos estados"],
  ["toggle-group", "transforma", "C", "S", "bd", "Control segmentado", ["segmented-control"]],
  ["tooltip", "web", "—", "", "", "No hay hover: la ayuda se escribe en la pantalla"],

  // ── upload ──────────────────────────────────────────────────────────────────
  ["attachment-list", "igual", "G", "M", "bd", "Misma colección"],
  ["file-preview", "igual", "G", "S", "bd", "Misma ficha; al tocar, la vista previa del sistema"],
  ["file-upload", "nativa", "I", "M", "bdc", "Selector de fotos y documentos del sistema"],
  ["image-cropper", "nativa", "I", "M", "bdc", "Recorte del selector de fotos del sistema"],
  ["import-csv-panel", "web", "—", "", "", "Importar CSV es trabajo de escritorio"],
  ["upload-progress", "igual", "I", "S", "bd", "Misma barra"],
  ["upload-zone", "web", "—", "", "", "No hay arrastrar y soltar: file-upload"],

  // ── utility ─────────────────────────────────────────────────────────────────
  ["action-tile", "igual", "G", "S", "bdc", "Misma tarjeta pulsable"],
  ["icon-tile", "igual", "B", "S", "bdc", "Misma baldosa"],
  ["page-header", "transforma", "A", "M", "bd", "Cabecera grande nativa que se pliega al hacer scroll", ["screen-header"]],
  ["section-header", "igual", "B", "S", "bdc", "Cabecera de sección de lista"],
  ["tag", "igual", "B", "S", "bdc", "Misma etiqueta"],
];

/** Piezas que solo existen en móvil. Aún no están en el catálogo: nacen en su ola. */
/** @type {readonly Fila[]} */
export const SOLO_MOVIL = [
  ["bottom-sheet", "movil", "A", "L", "bdc", "La hoja inferior con alturas (media, completa): sustituye a modales y drawers"],
  ["action-sheet", "movil", "A", "S", "bdc", "Elegir una acción entre varias desde abajo"],
  ["screen-header", "movil", "A", "M", "bdc", "La cabecera de pantalla: título grande que se pliega en iOS, barra de Material en Android"],
  ["keyboard-footer", "movil", "A", "M", "bdc", "El pie con el botón principal que sube con el teclado"],
  ["haptics", "movil", "B", "S", "bdc", "Tokens de háptico: éxito, aviso, error, selección, toque"],
  ["swipe-row", "movil", "D", "M", "bd", "Acciones al deslizar una fila, siempre con alternativa visible"],
  ["pull-to-refresh", "movil", "D", "S", "bdc", "Deslizar hacia abajo para actualizar"],
  ["offline-banner", "movil", "I", "M", "bdc", "Aviso de sin conexión y cola de lo que espera enviarse"],
  ["notification-prompt", "movil", "I", "M", "bdc", "Pedir permiso de avisos explicando para qué, antes del diálogo del sistema"],
  ["biometric-gate", "movil", "I", "M", "bd", "Entrar con Face ID o huella"],
  ["quick-actions", "movil", "I", "S", "bd", "Atajos del icono de la app: «Nueva cita», «Cobrar»"],
  ["share-sheet", "movil", "I", "S", "bdc", "Compartir con la hoja del sistema (recibo, enlace de reserva)"],
  ["camera-capture", "movil", "I", "M", "bd", "Foto del corte para la ficha del cliente"],
  ["home-widget", "movil", "I", "L", "bc", "Widget de inicio: la próxima cita. Swift (WidgetKit) y Kotlin (Glance) como módulos"],
  ["live-activity", "movil", "I", "L", "bc", "La cita en curso en la pantalla bloqueada. Swift (ActivityKit) como módulo"],
];
