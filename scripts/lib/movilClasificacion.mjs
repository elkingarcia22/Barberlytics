/**
 * Vaho en móvil · fase 1: la clasificación de cada pieza del catálogo.
 *
 * Una fila por pieza: [id, clase, ola, esfuerzo, alcance, cómo es en móvil, depende de].
 * `npm run movil:matriz` la cruza con `ai-tools/catalog.json` y escribe `docs/movil/MATRIZ.md`;
 * falla si una pieza del catálogo no está aquí o si aquí sobra una que ya no existe.
 *
 * - clase: "igual" (misma pieza y props) · "transforma" (mismo propósito, otra forma) ·
 *   "nativa" (la pinta el sistema, Vaho la viste) · "web" (solo web) · "movil" (solo móvil, nueva).
 * - ola: A esqueleto · B primitivos · C formularios · D listas · E fechas y agenda · F datos y
 *   gráficas · G paneles y bloques · H IA y chat · I solo móvil · J atmósfera · "núcleo" (lógica
 *   compartida, fase 2) · "—" (no va a móvil).
 * - esfuerzo: S (horas) · M (un par de días) · L (una semana o más, con investigación larga).
 * - alcance: p = la plataforma (una sola app para todos los roles; cada rol ve lo que sus permisos
 *   dejan, igual que en web) · r = la reserva del cliente. Vacío: ninguna la pide aún.
 *
 * La misma decisión vale para dos alcances: la app nativa y la web en pantalla chica (tableta y
 * teléfono). `WEB_COMPACTA` dice qué hace la web en pantalla chica cuando no es lo mismo que la app:
 * es obligatorio para las clases «nativa», «web» y «movil».
 *
 * Es una primera pasada: la ficha de investigación de cada pieza (docs/movil/piezas/<id>.md) puede
 * cambiar su clase. Si cambia, se corrige aquí.
 */

/** @typedef {"igual" | "transforma" | "nativa" | "web" | "movil"} Clase */
/** @typedef {[id: string, clase: Clase, ola: string, esfuerzo: "S" | "M" | "L" | "", alcance: string, nota: string, deps?: string[]]} Fila */

/** @type {readonly Fila[]} */
export const CLASIFICACION = [
  // ── action-rail ─────────────────────────────────────────────────────────────
  ["compact-actions-row", "transforma", "G", "S", "p", "La misma fila de iconos; el campo de buscar lo pone la lista", ["action-sheet"]],
  ["action-fab", "transforma", "G", "S", "p", "Botón redondo abajo a la derecha con la acción principal, igual en iOS, Android y web chica", ["action-rail-shell"]],
  ["action-rail-shell", "transforma", "G", "M", "p", "Sin barra flotante: las acciones de pantalla van en la cabecera; al seleccionar filas, una barra de selección abajo", ["bottom-sheet", "rail-button"]],
  ["confirm-action-popover", "transforma", "A", "S", "p", "Sin uso en el producto: se absorbe en la alerta nativa o la hoja de acciones, no se construye", ["alert-dialog", "action-sheet"]],
  ["data-list-action-rail", "transforma", "G", "M", "p", "La barra de abajo de una lista; al seleccionar, sus acciones sustituyen a las de la pantalla", ["action-rail-shell", "list-item"]],
  ["drawer-action-rail", "transforma", "G", "S", "p", "Se absorbe en `keyboard-footer`", ["keyboard-footer"]],
  ["rail-button", "transforma", "G", "S", "p", "Botón de la barra con blanco de 44 pt / 48 dp; sin háptico", ["button"]],
  ["rail-drag-handle", "web", "—", "", "", "En el teléfono la barra no se recoloca: su sitio es abajo"],
  ["rail-overflow-menu", "nativa", "G", "S", "p", "Se absorbe en `Menu` (el «⋯» de la cabecera)", ["dropdown-menu"]],
  ["rail-selection-chip", "transforma", "D", "S", "p", "El título de la pantalla en modo selección («3 seleccionadas») con «Listo»", ["screen-header"]],
  ["rail-settings-menu", "web", "—", "", "", "La barra móvil no tiene ajustes de eje ni de ocultarse"],

  // ── ai ──────────────────────────────────────────────────────────────────────
  ["ai-agent-drawer", "web", "—", "", "", "Sin uso y con textos de otro producto: no se porta; candidata a retirarse"],
  ["ai-analyzing-state", "igual", "H", "S", "pr", "La misma espera de IA, con Reanimated"],
  ["ai-button", "igual", "B", "S", "p", "Mismo botón de IA", ["button"]],
  ["ai-generated-badge", "transforma", "H", "S", "p", "Sin tooltip: al tocar la chispa se explica en una hoja pequeña"],
  ["ai-insight-card", "igual", "H", "M", "p", "Misma tarjeta, a ancho completo"],
  ["ai-loader", "transforma", "H", "S", "p", "Se absorbe en `ai-analyzing-state`", ["ai-analyzing-state"]],
  ["ai-panel", "igual", "H", "M", "p", "Mismo contenedor, a ancho completo"],
  ["ai-spark-glyph", "igual", "H", "S", "pr", "Misma marca, animada con Reanimated"],
  ["chat-action-card", "igual", "H", "M", "p", "Misma tarjeta de cambio propuesto"],
  ["chat-composer", "transforma", "H", "L", "pr", "Teclado y dictado del sistema; Intro baja de línea y se envía con el botón", ["keyboard-footer"]],
  ["chat-panel", "transforma", "H", "S", "p", "Se absorbe en `chat-screen`: no hay panel lateral", ["chat-screen"]],
  ["chat-question-card", "igual", "H", "M", "pr", "Se contesta tocando; sin atajos de número"],
  ["chat-screen", "transforma", "H", "L", "pr", "La pantalla del chat con el teclado y el área segura resueltos", ["chat-thread", "chat-composer"]],
  ["chat-thread", "igual", "H", "M", "pr", "Mismo hilo; copiar y editar con pulsación larga", ["row-context-menu"]],
  ["chat-voice-mode", "transforma", "H", "L", "pr", "Micrófono, sesión de audio y voz del sistema; pantalla completa"],
  ["chip", "igual", "B", "S", "pr", "Misma pastilla, con blanco táctil completo"],
  ["clipper-orb", "igual", "H", "M", "pr", "El orbe en Skia/Reanimated"],
  ["save-indicator", "igual", "G", "S", "p", "Mismo indicador; su estado «sin conexión» se enlaza con el aviso de sin conexión", ["offline-banner"]],

  // ── atmosphere ──────────────────────────────────────────────────────────────
  ["barber-glyph", "transforma", "J", "S", "", "Grafismo de fondo en SVG, solo en vacíos y portadas"],
  ["barber-piece", "web", "—", "", "", "Objetos animados de la landing y la doc"],
  ["barber-pole", "web", "—", "", "", "El poste se queda en la landing"],
  ["barber-scene", "web", "—", "", "", "Escenas de la doc"],
  ["cut-line", "web", "—", "", "", "Separador de landing"],
  ["enter", "transforma", "J", "S", "pr", "Animación de entrada de Reanimated"],
  ["foil", "web", "—", "", "", "Lámina de titular de landing"],
  ["grain", "transforma", "J", "S", "pr", "Grano como imagen en mosaico (PNG de 128 px), muy suave; sin Skia"],
  ["hair-burst", "transforma", "J", "M", "r", "Celebración con háptico de éxito", ["haptics"]],
  ["hair-canvas", "web", "—", "", "", "Portada de landing"],
  ["halo", "transforma", "J", "S", "pr", "Halo quieto en SVG detrás de la cabecera"],
  ["logo-growth", "web", "—", "", "", "Animación grande de marca"],
  ["logo-motion", "transforma", "J", "S", "pr", "El logo animado del inicio de sesión; el arranque no se anima"],
  ["marquee", "web", "—", "", "", "Ticker de landing"],
  ["pole-ring", "web", "—", "", "", "La rueda se queda en la landing"],
  ["reveal", "transforma", "J", "S", "pr", "Se absorbe en `enter`: en el teléfono no se revela al hacer scroll (falla con listas recicladas)", ["enter"]],
  ["rotating-seal", "web", "—", "", "", "El sello se queda en la landing"],
  ["tilt", "web", "—", "", "", "Sigue al puntero: no hay puntero"],
  ["vapor", "transforma", "J", "L", "pr", "Shader en Skia, solo en portadas; se apaga con reducir movimiento"],
  ["vignette", "transforma", "J", "S", "pr", "Viñeta en SVG"],

  // ── blocks ──────────────────────────────────────────────────────────────────
  ["action-footer", "transforma", "G", "M", "p", "Pie fijo con la salida recomendada; las demás en hoja de acciones", ["action-sheet", "keyboard-footer"]],
  ["dashboard-parts", "transforma", "F", "S", "p", "Un tema a la vez, con sus pestañas encima; las cifras quedan fuera", ["dashboard-section", "thema-tabs"]],
  ["dashboard-section", "transforma", "F", "M", "p", "Una columna; cada gráfica a ancho completo", ["chart-card"]],
  ["data-list-block", "transforma", "D", "L", "p", "Lista con búsqueda nativa, filtros en hoja y filas deslizables; sin columnas", ["list-item", "swipe-row", "filter-panel", "search-field", "pull-to-refresh"]],
  ["detail-drawer", "transforma", "F", "M", "p", "Pantalla con «Atrás»: la cifra arriba y sus listas debajo"],
  ["filter-tiles", "transforma", "D", "M", "p", "Chips con su cifra en una fila con scroll horizontal", ["chip"]],
  ["form-drawer", "transforma", "C", "M", "p", "Hoja o pantalla modal con el botón sobre el teclado", ["bottom-sheet", "keyboard-footer"]],
  ["metric-row", "transforma", "F", "S", "p", "Rejilla de dos; una por fila si la tarjeta lleva gráfica al lado (sin carrusel: esconde cifras)", ["metric-card"]],
  ["metric-summary", "transforma", "F", "S", "p", "Una línea que se toca y abre las tarjetas en una hoja", ["metric-row", "bottom-sheet"]],
  ["module-shell", "transforma", "A", "L", "p", "Pantalla de la pila con cabecera grande; las pestañas del módulo como control segmentado", ["screen-header", "thema-tabs"]],
  ["picker-field", "transforma", "C", "M", "pr", "Fila que abre una pantalla de selección con búsqueda"],
  ["settings-drawer", "transforma", "G", "L", "p", "Pantallas de ajustes: lista agrupada como la de Ajustes del teléfono", ["settings"]],
  ["task-panel", "transforma", "G", "L", "p", "Pantalla modal de pasos con un solo botón final", ["keyboard-footer"]],

  // ── charts ──────────────────────────────────────────────────────────────────
  ["area-chart", "transforma", "F", "M", "p", "`CartesianChart` en SVG (kind area); tocar y arrastrar muestra el valor en una línea fija", ["chart-card"]],
  ["bar-chart", "transforma", "F", "M", "p", "`CartesianChart` en SVG (kind bar); tocar una barra la destaca", ["chart-card"]],
  ["bar-list", "igual", "F", "S", "p", "Mismo ranking"],
  ["chart-card", "transforma", "F", "L", "p", "Tarjeta a ancho completo; «Ver detalle» abre su pantalla", ["detail-drawer", "chart-shell"]],
  ["chart-legend", "transforma", "F", "S", "p", "Tocar destaca la parte (no pasar el cursor)"],
  ["chart-shell", "igual", "F", "M", "p", "Mismos cuatro estados"],
  ["composition-donut", "igual", "F", "M", "p", "Mismo anillo, en SVG; la leyenda debajo"],
  ["distribution-bar", "igual", "F", "S", "p", "Misma barra"],
  ["donut-chart", "transforma", "F", "S", "p", "Se absorbe en `composition-donut`: sin uso en el producto", ["composition-donut"]],
  ["echart", "web", "—", "", "", "ECharts no corre nativo: sus usos pasan a Victory Native/Skia"],
  ["heatmap-chart", "transforma", "F", "M", "p", "Celdas grandes con scroll; tocar una celda dice su valor"],
  ["heatmap-explorer", "web", "—", "", "", "Exploración de escritorio"],
  ["heatmap-matrix", "web", "—", "", "", "Tabla jerárquica ancha"],
  ["kpi-card", "transforma", "F", "S", "p", "Se absorbe en `metric-card`: sin uso en el producto", ["metric-card"]],
  ["line-chart", "transforma", "F", "S", "p", "`CartesianChart` con kind line; sin construir aparte", ["chart-card"]],
  ["metric-card", "igual", "F", "S", "p", "Misma tarjeta"],
  ["segment-donut", "igual", "F", "S", "p", "Mismo anillo, en SVG nativo"],
  ["sparkline-chart", "igual", "F", "S", "p", "Misma línea, en SVG nativo"],
  ["waffle-chart", "igual", "F", "S", "p", "Misma cuadrícula"],

  // ── comments ────────────────────────────────────────────────────────────────
  ["comment-layer", "web", "—", "", "", "Comentar sobre la pantalla es de la revisión en web"],
  ["comments-panel", "web", "—", "", "", "Revisión interna en web"],
  ["comments-toggle", "web", "—", "", "", "Revisión interna en web"],

  // ── data-display ────────────────────────────────────────────────────────────
  ["journey-loop", "transforma", "F", "M", "p", "El recorrido en vertical"],
  ["kanban", "web", "—", "", "", "Solo web hasta que una pantalla lo pida; la forma está en ola-g.md"],
  ["list-item", "igual", "D", "M", "pr", "La pieza base de toda lista móvil; blanco táctil de la fila entera"],
  ["progress-ring", "igual", "B", "S", "pr", "Mismo anillo, en SVG nativo"],
  ["row-actions-menu", "nativa", "D", "S", "p", "Menú nativo del botón «⋯» de la fila", ["dropdown-menu"]],
  ["row-context-menu", "nativa", "D", "M", "p", "Pulsación larga con vista previa: el menú contextual del sistema", ["context-menu"]],
  ["sortable", "transforma", "D", "M", "p", "Reordenar con pulsación larga y háptico al soltar", ["haptics"]],
  ["status-badge", "igual", "B", "S", "pr", "Mismo vocabulario de estado"],
  ["status-badge-animated", "transforma", "B", "S", "p", "Se absorbe en `status-badge` con `live`: el cambio entra con un fundido y se anuncia", ["status-badge"]],
  ["table-config", "web", "—", "", "", "En móvil no hay columnas que configurar"],
  ["table-header-controls", "transforma", "D", "S", "p", "«Seleccionar» en la cabecera abre el modo selección de la lista", ["screen-header"]],
  ["table-shell", "transforma", "D", "M", "p", "Sección de lista con título y su estado vacío", ["list-item"]],
  ["ticket-card", "igual", "G", "M", "r", "Misma entrada; puede ir a la billetera del teléfono más adelante"],
  ["timeline", "igual", "G", "M", "pr", "Misma línea de tiempo"],
  ["tree", "transforma", "G", "M", "p", "Acordeones anidados: cada rama se abre en su sitio y su casilla marca todo lo de dentro", ["collapsible"]],

  // ── date ────────────────────────────────────────────────────────────────────
  ["date-filter-bar", "transforma", "E", "S", "p", "Se absorbe en `date-range-picker` (sus atajos): sin uso en el producto", ["date-range-picker"]],
  ["date-picker", "nativa", "E", "M", "pr", "Selector de fecha del sistema (Expo UI)"],
  ["date-range-picker", "transforma", "E", "M", "p", "Hoja con atajos y Desde/Hasta del sistema; en Android, el rango de Material", ["date-picker"]],
  ["dual-date-range-picker", "web", "—", "", "", "Dos campos con calendario doble: de escritorio"],
  ["event-calendar", "web", "—", "", "", "Sin uso: la agenda del producto es `resource-day-grid` y la vista Agenda"],
  ["month-picker", "transforma", "E", "S", "p", "Rueda nativa de mes y año; sin construir hasta que una pantalla la pida"],
  ["period-navigator", "transforma", "E", "S", "p", "Es `period-stepper` con el segmentado del grano encima", ["segmented-control"]],
  ["period-selector", "transforma", "E", "S", "p", "Se absorbe en los atajos de `date-range-picker` o en `select`: sin uso fuera de DateFilterBar", ["date-range-picker"]],
  ["period-stepper", "transforma", "E", "M", "p", "Flechas y deslizar sobre el contenido; absorbe a `period-navigator`"],
  ["quarter-selector", "igual", "E", "S", "p", "Mismos cuatro botones; sin construir hasta que una pantalla lo pida"],
  ["range-slider", "transforma", "C", "M", "p", "Dos pulgares grandes con háptico en cada paso", ["haptics"]],
  ["time-picker", "transforma", "E", "M", "pr", "La lista de horas de Vaho en una hoja: el selector del sistema no tiene paso ni horas bloqueadas"],
  ["date-utils", "igual", "núcleo", "S", "pr", "Funciones puras: se comparten tal cual"],

  // ── feedback ────────────────────────────────────────────────────────────────
  ["attention-center", "transforma", "G", "L", "p", "Lista de temas; cada tema abre sus casos en una pantalla"],
  ["attention-strip", "igual", "G", "M", "p", "Misma franja, con scroll horizontal si no cabe"],
  ["empty-state", "igual", "B", "S", "pr", "Mismo vacío"],
  ["empty-state-action-button", "igual", "B", "S", "pr", "Mismo botón"],
  ["screen-skeletons", "igual", "B", "M", "pr", "Mismas siluetas, con las formas de las pantallas móviles"],
  ["spinner", "nativa", "B", "S", "pr", "Indicador de actividad del sistema, en el tono de Vaho"],
  ["thema-toaster", "transforma", "B", "M", "pr", "Aviso arriba, dentro del área segura, con háptico", ["haptics"]],

  // ── feedback-loop ───────────────────────────────────────────────────────────
  ["feedback-campaign", "transforma", "I", "M", "p", "Pedir opinión dentro de la app, en el momento, sin recorridos largos"],
  ["feedback-dialog", "transforma", "I", "M", "p", "Hoja con la captura de pantalla del sistema", ["bottom-sheet"]],
  ["feedback-launcher", "transforma", "I", "S", "p", "Se absorbe en una fila «Contar algo» de «Más» y en la campaña; no hay botón flotante", ["feedback-campaign"]],
  ["guided-tour", "web", "—", "", "", "Sin uso directo; Apple pide no encadenar avisos de bienvenida"],

  // ── forms ───────────────────────────────────────────────────────────────────
  ["color-picker", "nativa", "C", "M", "p", "Selector de color del sistema en iOS; propio en Android"],
  ["condition-builder", "web", "—", "", "", "Armar filtros con condiciones es trabajo de escritorio"],
  ["field", "igual", "C", "M", "pr", "Mismo envoltorio; el error se anuncia al lector de pantalla"],
  ["filter-bar", "transforma", "D", "M", "p", "Búsqueda en la cabecera y chips debajo", ["search-field", "chip"]],
  ["filter-panel", "transforma", "D", "L", "p", "Hoja «Filtros» con contador y «Ver N resultados»", ["bottom-sheet"]],
  ["form-section", "transforma", "C", "S", "p", "Grupo de lista insertado, como en Ajustes"],
  ["input-otp", "igual", "C", "M", "pr", "Autocompleta el código del SMS (oneTimeCode / SMS Retriever)"],
  ["multi-select", "transforma", "C", "M", "p", "Pantalla de selección con casillas y búsqueda"],
  ["number-field", "transforma", "C", "S", "p", "Teclado numérico; − y + grandes"],
  ["phone-input", "transforma", "C", "M", "pr", "Teclado de teléfono, autocompletar y país en pantalla de selección"],
  ["rating", "igual", "C", "S", "pr", "Mismas estrellas, más grandes, con háptico", ["haptics"]],
  ["rich-text-editor", "web", "—", "", "", "Redactar una política con títulos y listas es trabajo de escritorio; en la app se escribe texto corriente"],
  ["searchable-select", "transforma", "C", "M", "pr", "Pantalla de selección con búsqueda", ["search-field"]],
  ["settings", "transforma", "G", "M", "p", "Lista agrupada con controles nativos (interruptor, menú)", ["switch"]],
  ["single-select", "transforma", "C", "M", "pr", "Menú nativo si son pocas opciones; si no, pantalla de selección", ["dropdown-menu"]],

  // ── icons ───────────────────────────────────────────────────────────────────
  ["glass-icon", "igual", "B", "M", "pr", "Misma ilustración, en SVG nativo"],
  ["thema-icon", "igual", "B", "S", "pr", "Mismo registro concepto → icono, con el paquete de Hugeicons para React Native"],

  // ── layout ──────────────────────────────────────────────────────────────────
  ["account-menu", "transforma", "A", "M", "p", "La foto en la cabecera abre la pantalla de cuenta (quién soy, sucursal, rol)"],
  ["admin-shell", "transforma", "A", "L", "p", "Pestañas nativas + pila de pantallas; no hay menú lateral", ["thema-mobile-tab-bar", "screen-header"]],
  ["agent-view", "web", "—", "", "", "La app no lo muestra; candidata a retirarse también en la web"],
  ["app-header", "transforma", "A", "M", "p", "La cabecera nativa de la pila: título, atrás y acciones", ["screen-header"]],
  ["app-sidebar", "web", "—", "", "", "Lo sustituyen las pestañas de abajo"],
  ["company-menu", "transforma", "A", "S", "p", "Sin uso en el producto: cambiar de sucursal vive en la pantalla de cuenta", ["bottom-sheet"]],
  ["cover-hero", "transforma", "G", "M", "r", "Foto que se estira al tirar hacia abajo"],
  ["header", "web", "—", "", "", "Lo cubre la cabecera nativa"],
  ["info-card", "igual", "G", "S", "pr", "Mismo bloque"],
  ["nav-row", "igual", "D", "S", "pr", "Fila con flecha: la forma natural de navegar en el teléfono"],
  ["page-shell", "transforma", "A", "M", "pr", "Scroll del sistema con área segura, teclado y deslizar para actualizar", ["pull-to-refresh"]],
  ["panel-box", "igual", "G", "S", "p", "Misma caja"],
  ["panel-card", "igual", "G", "M", "p", "Misma tarjeta teñida"],
  ["panel-question", "igual", "G", "S", "p", "Misma pregunta"],
  ["panel-subpage", "transforma", "G", "M", "p", "Entra en la pila con el «Atrás» del sistema y el gesto de volver"],
  ["process-center", "transforma", "I", "M", "p", "Avisos del sistema cuando termina algo largo (importaciones)", ["notification-prompt"]],
  ["resizable", "web", "—", "", "", "Paneles redimensionables: de escritorio"],
  ["sidebar-icon-rail", "web", "—", "", "", "Lo sustituyen las pestañas de abajo"],
  ["workspace-menu", "web", "—", "", "", "La cuenta vive en la pantalla de cuenta"],

  // ── media ───────────────────────────────────────────────────────────────────
  ["empty-gallery-state", "igual", "B", "S", "p", "Mismo vacío"],
  ["gallery", "transforma", "G", "M", "pr", "Rejilla de tres con visor a pantalla completa", ["media-preview"]],
  ["image-grid", "transforma", "G", "M", "pr", "Rejilla de tres columnas, sin bento"],
  ["media-preview", "transforma", "G", "M", "pr", "Visor con pellizco para acercar y deslizar para cerrar"],
  ["preview-card", "igual", "G", "S", "p", "Misma tarjeta"],
  ["thema-carousel", "transforma", "G", "S", "r", "Se absorbe en `carousel`", ["carousel"]],

  // ── navigation ──────────────────────────────────────────────────────────────
  ["breadcrumbs", "web", "—", "", "", "En el teléfono: el «Atrás» del sistema y el título"],
  ["global-search", "transforma", "D", "L", "p", "Pantalla de búsqueda con la barra nativa", ["search-field"]],
  ["pagination-shell", "transforma", "D", "S", "p", "Carga al llegar al final de la lista"],
  ["scrollspy", "web", "—", "", "", "Índice lateral de escritorio"],
  ["search-field", "nativa", "D", "M", "pr", "Barra de búsqueda del sistema"],
  ["stepper", "transforma", "C", "S", "pr", "Progreso compacto arriba («Paso 2 de 4»)"],
  ["tabs-nav", "transforma", "A", "S", "p", "Sin uso en el producto: se resuelve con el control segmentado", ["segmented-control"]],
  ["thema-mobile-tab-bar", "nativa", "A", "M", "pr", "Las pestañas de abajo del sistema (Expo Router Native Tabs)"],
  ["thema-product-header", "web", "—", "", "", "Cabecera de producto dentro de la plataforma web"],
  ["thema-tabs", "transforma", "A", "M", "p", "Control segmentado nativo en iOS; pestañas superiores de Material en Android", ["segmented-control"]],

  // ── overlays ────────────────────────────────────────────────────────────────
  ["confirm-dialog", "nativa", "A", "S", "pr", "Alerta del sistema con la voz de Vaho", ["alert-dialog"]],
  ["drawer-section", "igual", "G", "S", "p", "Misma tarjeta"],
  ["drawer-shell", "transforma", "A", "L", "pr", "Hoja con alturas o pantalla modal", ["bottom-sheet"]],
  ["modal-shell", "transforma", "A", "M", "pr", "Hoja; pantalla completa si es un formulario largo", ["bottom-sheet"]],
  ["record-modal", "transforma", "G", "M", "p", "Pantalla de detalle en la pila"],
  ["side-panel-shell", "transforma", "A", "M", "p", "Pantalla en la pila: el panel de la cita es una pantalla"],
  ["template-catalog-drawer", "transforma", "G", "M", "p", "Pantalla de galería de plantillas"],
  ["truncation-tooltip", "web", "—", "", "", "En el teléfono el texto se envuelve o se abre el detalle"],

  // ── scheduling ──────────────────────────────────────────────────────────────
  ["day-strip", "igual", "E", "M", "pr", "Ya pensada para el dedo"],
  ["month-occupancy-grid", "transforma", "E", "M", "p", "Mes compacto; tocar un día abre su detalle"],
  ["resource-day-grid", "transforma", "E", "L", "p", "Todos lado a lado o un barbero a lo ancho, elegido en la tira de caras. Mantener abre las acciones; mantener y mover cambia la hora o la columna"],
  ["shift-week-compact", "transforma", "E", "M", "p", "Los días en tira arriba y una fila por persona con sus horas de ese día"],
  ["time-slot-groups", "igual", "E", "S", "pr", "Mismas franjas"],
  ["time-slot-picker", "igual", "E", "M", "pr", "Mismo selector de día y hora", ["day-strip", "time-slot-groups"]],

  // ── selection ───────────────────────────────────────────────────────────────
  ["card-selection", "igual", "C", "S", "pr", "Mismas tarjetas, en una columna"],
  ["checkbox-card-group", "igual", "C", "S", "pr", "Mismas tarjetas, en una columna"],
  ["inline-list", "transforma", "G", "M", "p", "Pantalla de selección en la pila"],
  ["option-tile", "igual", "C", "S", "pr", "Mismo tile"],
  ["panel-field", "transforma", "G", "M", "p", "Fila que abre su pantalla de selección", ["inline-list"]],
  ["radio-card-group", "igual", "C", "S", "pr", "Mismas tarjetas"],
  ["segmented-control", "nativa", "A", "S", "pr", "Control segmentado del sistema (Expo UI); como máximo cinco opciones"],
  ["selectable-card", "igual", "C", "S", "pr", "Misma tarjeta"],
  ["selectable-row", "igual", "C", "S", "pr", "Misma fila"],
  ["select-mark", "igual", "C", "S", "pr", "Misma marca"],
  ["template-tile", "igual", "G", "S", "p", "Misma ficha"],

  // ── typography ──────────────────────────────────────────────────────────────
  ["heading", "igual", "B", "S", "pr", "Mismos niveles; crecen con la letra grande del sistema"],
  ["text", "igual", "B", "S", "pr", "Mismos ejes; crecen con la letra grande del sistema"],

  // ── ui ──────────────────────────────────────────────────────────────────────
  ["accordion", "igual", "B", "M", "pr", "Mismas secciones plegables"],
  ["activity-dropdown", "transforma", "G", "S", "p", "No se construye: su papel lo hace `accordion` con filas", ["accordion"]],
  ["alert", "igual", "B", "S", "pr", "Mismo aviso en línea"],
  ["alert-dialog", "nativa", "A", "S", "pr", "Alerta del sistema (UIAlertController / AlertDialog)"],
  ["avatar", "igual", "B", "S", "pr", "Mismo avatar"],
  ["badge", "igual", "B", "S", "pr", "Misma etiqueta"],
  ["barberlytics-logo", "igual", "B", "S", "pr", "Mismo logo en SVG nativo"],
  ["border-beam", "transforma", "J", "S", "p", "Haz en SVG + Reanimated, con medida"],
  ["button", "igual", "B", "M", "pr", "Mismas variantes; blanco de 44 pt / 48 dp, estado pulsado y háptico ligero", ["haptics"]],
  ["button-group", "web", "—", "", "", "En el teléfono no se juntan botones: para elegir, `segmented-control`; para actuar, uno a la vista y el resto en el menú"],
  ["calendar", "transforma", "E", "S", "pr", "Se absorbe: el mes lo dibuja el sistema dentro de `date-picker`", ["date-picker"]],
  ["card", "igual", "B", "S", "pr", "Misma superficie"],
  ["carousel", "transforma", "G", "M", "r", "Paginador horizontal del sistema con puntos"],
  ["checkbox", "transforma", "C", "S", "pr", "Casilla de 24 con blanco de 44, la misma marca (SelectMark) en iOS y Android"],
  ["collapsible", "igual", "B", "S", "pr", "Mismo desplegable"],
  ["command", "web", "—", "", "", "La paleta ⌘K: en el teléfono la búsqueda es una pantalla (global-search)"],
  ["context-menu", "nativa", "D", "M", "p", "Menú contextual del sistema con pulsación larga"],
  ["dialog", "transforma", "A", "M", "pr", "Hoja inferior", ["bottom-sheet"]],
  ["dropdown-menu", "nativa", "A", "M", "pr", "Menú del sistema (UIMenu / DropdownMenu de Compose)"],
  ["fluid-highlight", "web", "—", "", "p", "Sin hover en el teléfono, y los controles del sistema ya deslizan su indicador"],
  ["hover-card", "web", "—", "", "", "No hay hover"],
  ["input", "igual", "C", "M", "pr", "Mismo campo; tipo de teclado, autocompletar y «Siguiente» del teclado"],
  ["input-group", "transforma", "C", "S", "p", "Se absorbe en `input`: `prefix`, `suffix`, `leading` y `trailing`", ["input"]],
  ["kbd", "web", "—", "", "", "No hay atajos de teclado"],
  ["label", "igual", "C", "S", "pr", "Misma etiqueta"],
  ["magic-card", "web", "—", "", "", "Su efecto es al pasar el cursor"],
  ["moving-border-beam", "transforma", "J", "S", "p", "Haz de IA en SVG + Reanimated"],
  ["pagination", "web", "—", "", "p", "No se usa en el producto; en el teléfono la lista carga al llegar al final (data-list-block)"],
  ["popover", "transforma", "A", "M", "p", "Hoja pequeña o menú; en iPad, globo real", ["bottom-sheet"]],
  ["progress", "igual", "B", "S", "pr", "Misma barra"],
  ["radio-group", "transforma", "C", "S", "pr", "Lista con marca de elegido en iOS; radio de Material en Android"],
  ["scroll-area", "web", "—", "", "", "El scroll es el del sistema"],
  ["select", "transforma", "C", "M", "pr", "Menú del sistema o pantalla de selección", ["single-select"]],
  ["separator", "igual", "B", "S", "pr", "Misma línea (hairline)"],
  ["sheet", "transforma", "A", "S", "pr", "Es la hoja inferior con alturas", ["bottom-sheet"]],
  ["skeleton", "igual", "B", "S", "pr", "Mismo marcador con el barrido compartido"],
  ["slider", "nativa", "C", "S", "p", "Slider del sistema"],
  ["switch", "nativa", "C", "S", "pr", "Interruptor del sistema"],
  ["table", "web", "—", "", "", "En el teléfono las tablas son listas"],
  ["tabs", "transforma", "A", "M", "pr", "Control segmentado o pestañas superiores", ["thema-tabs"]],
  ["textarea", "igual", "C", "S", "pr", "Mismo campo; crece con el texto"],
  ["thema-logo", "web", "—", "", "", "Isotipo antiguo (legacy)"],
  ["sonner", "transforma", "B", "M", "pr", "Aviso arriba con háptico", ["thema-toaster"]],
  ["toggle", "igual", "C", "S", "p", "Mismo botón de dos estados"],
  ["toggle-group", "transforma", "C", "S", "p", "Una opción: control segmentado. Varias: chips que pasan de línea, y los días en siete casillas", ["segmented-control"]],
  ["tooltip", "web", "—", "", "", "No hay hover: la ayuda se escribe en la pantalla"],

  // ── upload ──────────────────────────────────────────────────────────────────
  ["attachment-list", "igual", "G", "M", "p", "Misma colección"],
  ["file-preview", "igual", "G", "S", "p", "Misma ficha; al tocar, la vista previa del sistema"],
  ["file-upload", "nativa", "I", "M", "pr", "Selector de fotos y documentos del sistema"],
  ["image-cropper", "igual", "I", "M", "pr", "El mismo recorte, con el dedo: arrastrar, pellizcar y girar de 90 en 90. Para una foto suelta sirve el del sistema"],
  ["import-csv-panel", "web", "—", "", "", "Importar CSV es trabajo de escritorio"],
  ["upload-progress", "igual", "I", "S", "p", "Misma barra"],
  ["upload-zone", "web", "—", "", "", "No hay arrastrar y soltar: file-upload"],

  // ── utility ─────────────────────────────────────────────────────────────────
  ["action-tile", "igual", "G", "S", "pr", "Misma tarjeta pulsable"],
  ["icon-tile", "igual", "B", "S", "pr", "Misma baldosa"],
  ["page-header", "transforma", "A", "M", "p", "Cabecera grande nativa que se pliega al hacer scroll", ["screen-header"]],
  ["section-header", "igual", "B", "S", "pr", "Cabecera de sección de lista"],
  ["tag", "igual", "B", "S", "pr", "Misma etiqueta"],
];

/** Piezas que solo existen en móvil. Aún no están en el catálogo: nacen en su ola. */
/** @type {readonly Fila[]} */
export const SOLO_MOVIL = [
  ["bottom-sheet", "movil", "A", "L", "pr", "La hoja inferior con alturas (media, completa): sustituye a modales y drawers"],
  ["action-sheet", "movil", "A", "S", "pr", "Elegir una acción entre varias desde abajo"],
  ["screen-header", "movil", "A", "M", "pr", "La cabecera de pantalla: título grande que se pliega en iOS, barra de Material en Android"],
  ["keyboard-footer", "movil", "A", "M", "pr", "El pie con el botón principal que sube con el teclado"],
  ["selection-screen", "movil", "C", "M", "pr", "Pantalla para elegir entre muchas: se empuja en la pila, con buscador desde 11 y «Listo (N)» en la múltiple"],
  ["haptics", "movil", "B", "S", "pr", "Tokens de háptico: éxito, aviso, error, selección, toque"],
  ["swipe-row", "movil", "D", "M", "p", "Acciones al deslizar una fila, siempre con alternativa visible"],
  ["pull-to-refresh", "movil", "D", "S", "pr", "Deslizar hacia abajo para actualizar; es una prop (onRefresh) de la lista y de page-shell, no una pieza aparte"],
  ["offline-banner", "movil", "I", "M", "pr", "Aviso de sin conexión y cola de lo que espera enviarse"],
  ["notification-prompt", "movil", "I", "M", "pr", "Pedir permiso de avisos explicando para qué, antes del diálogo del sistema"],
  ["biometric-gate", "movil", "I", "M", "p", "Entrar con Face ID o huella"],
  ["quick-actions", "movil", "I", "S", "p", "Atajos del icono de la app: «Nueva cita», «Cobrar»"],
  ["share-sheet", "movil", "I", "S", "pr", "Compartir con la hoja del sistema (recibo, enlace de reserva)"],
  ["camera-capture", "movil", "I", "M", "p", "Foto del corte para la ficha del cliente"],
  ["home-widget", "movil", "I", "L", "p", "Widget de inicio: la próxima cita. Swift (WidgetKit) y Kotlin (Glance) como módulos"],
  ["live-activity", "movil", "I", "L", "pr", "La cita en curso en la pantalla bloqueada. Swift (ActivityKit) como módulo"],
];

/**
 * Qué hace la web en pantalla chica (tableta y teléfono, por debajo de 1024 px) cuando no es lo
 * mismo que la app. Sin entrada: «igual» se ve igual, y «transforma» toma la misma forma que en la
 * app (la hoja inferior, la lista, las pestañas de abajo…), hecha con las piezas de la web.
 * @type {Readonly<Record<string, string>>}
 */
export const WEB_COMPACTA = {
  "button-group": "El mismo grupo; con el dedo cada botón se toca en 44 px",
  // nativas en la app: en la web, lo más cercano que da el navegador o una pieza de Vaho
  "event-calendar": "No se usa en el producto; en pantalla chica, la vista Agenda del calendario",
  "kanban": "Columnas con scroll lateral; mover con el menú de la tarjeta",
  "tree": "Sangría menor; cada nivel se abre en su sitio",
  "agent-view": "Pantalla completa por debajo de 1024 px",
  "ai-agent-drawer": "Hoja de abajo, como todo cajón",
  "selection-screen": "Hoja grande con la misma lista, con buscador desde 11 opciones",
  "guided-tour": "No se muestra por debajo de 1024 px: la campaña se pide con una hoja, sin recorrido",
  "rail-overflow-menu": "Hoja de acciones en vez del menú anclado",
  "row-actions-menu": "Hoja de acciones",
  "row-context-menu": "Pulsación larga abre la hoja de acciones",
  "date-picker": "`<input type=\"date\">`: el navegador abre el selector del teléfono",
  "time-picker": "El TimePicker de hoy con su lista en la hoja inferior (su ficha prohíbe `<input type=\"time\">`)",
  spinner: "El Spinner de hoy",
  "color-picker": "El ColorPicker de hoy, en una hoja",
  "search-field": "El SearchField de hoy a ancho completo, con «Cancelar»",
  "thema-mobile-tab-bar": "ThemaMobileTabBar (ya existe) en lugar del menú lateral",
  "confirm-dialog": "Hoja inferior con los botones apilados",
  "drawer-shell": "Hoja inferior pegada al borde, con asa para arrastrar y cerrar; el foco va a la hoja, no al primer campo",
  "modal-shell": "Hoja inferior «fit» con asa; `full` se queda a pantalla completa",
  sheet: "`side=\"bottom\"` trae el asa que se arrastra para cerrar",
  "side-panel-shell": "Cae a DrawerShell, que en pantalla chica es la hoja inferior",
  "segmented-control": "El SegmentedControl de hoy, a ancho completo",
  "fluid-highlight": "Igual que en escritorio; con el dedo no hay hover que seguir",
  "pagination": "Igual; las listas del producto cargan con su propio pie",
  "alert-dialog": "Hoja inferior con los botones apilados",
  "context-menu": "Pulsación larga abre la hoja de acciones",
  "dropdown-menu": "Hoja de acciones",
  slider: "El Slider de hoy con el pulgar más grande",
  switch: "El Switch de hoy con blanco táctil de 44",
  "file-upload": "`<input type=\"file\">` con `accept` y `capture`: abre la cámara o las fotos",
  "image-cropper": "El ImageCropper de hoy, a pantalla completa",

  // solo web (no van a la app nativa), pero la web en pantalla chica igual tiene que resolverlas
  "rail-drag-handle": "Se oculta: la barra va abajo",
  "rich-text-editor": "El mismo editor; la barra es una fila que se desliza, con botones de 44 px",
  "rail-settings-menu": "Se oculta",
  "barber-piece": "Igual: es de la landing y la doc",
  "barber-pole": "Igual: es de la landing",
  "barber-scene": "Igual: es de la doc",
  "cut-line": "Igual",
  foil: "Igual",
  "hair-canvas": "Igual, con menos hebras",
  "logo-growth": "Igual",
  marquee: "Igual",
  "pole-ring": "Igual",
  "rotating-seal": "Igual",
  tilt: "Se apaga: no hay puntero",
  echart: "Igual; tocar muestra el valor",
  "heatmap-explorer": "Una columna y scroll horizontal",
  "heatmap-matrix": "Scroll horizontal con la primera columna fija",
  "comment-layer": "Igual (revisión interna)",
  "comments-panel": "Pantalla completa (revisión interna)",
  "comments-toggle": "Igual (revisión interna)",
  "table-config": "Se oculta: la lista no tiene columnas",
  "dual-date-range-picker": "Pasa a DateRangePicker a pantalla completa",
  "condition-builder": "Una condición por fila, en una hoja",
  "app-sidebar": "Lo sustituyen ThemaMobileTabBar y «Más»",
  header: "La cabecera compacta de pantalla",
  resizable: "Paneles apilados",
  "sidebar-icon-rail": "Se oculta",
  "workspace-menu": "Va en la pantalla de cuenta",
  breadcrumbs: "Solo «Atrás» y el título",
  scrollspy: "Pestañas con scroll horizontal arriba",
  "thema-product-header": "Compacta: logo y título",
  "truncation-tooltip": "El texto se envuelve",
  command: "La pantalla de búsqueda (GlobalSearch)",
  "hover-card": "Se abre al tocar, como hoja",
  kbd: "Se oculta",
  "magic-card": "Sin el barrido; estado pulsado",
  "scroll-area": "El scroll del navegador",
  table: "Pasa a lista (DataListBlock con `fit` ya lo hace)",
  "thema-logo": "Igual (legacy)",
  tooltip: "No aparece al tocar: la ayuda va escrita",
  "import-csv-panel": "Igual, a pantalla completa",
  "upload-zone": "El botón de FileUpload; sin arrastrar",

  // solo móvil: lo que da el navegador
  "bottom-sheet": "Hoja inferior de la web (sobre `sheet`, con alturas y gesto para cerrar)",
  "action-sheet": "Igual, hecha con la hoja inferior",
  "screen-header": "Cabecera compacta de la web que se pliega con el scroll",
  "keyboard-footer": "Pie fijo que sube con el teclado (visualViewport)",
  haptics: "`navigator.vibrate` en Android; en iPhone no hay háptico desde la web",
  "swipe-row": "Igual, con gestos de puntero",
  "pull-to-refresh": "El del navegador; en la web instalada (PWA), propio",
  "offline-banner": "Igual (eventos online/offline)",
  "notification-prompt": "Notificaciones web (en iPhone solo con la web instalada)",
  "biometric-gate": "Llaves de acceso (passkeys) con WebAuthn",
  "quick-actions": "Atajos del manifiesto de la web instalada",
  "share-sheet": "Web Share API: abre la hoja del sistema",
  "camera-capture": "`<input type=\"file\" capture>`",
  "home-widget": "No existe en la web",
  "live-activity": "No existe en la web",
};

/**
 * Lo que va a la app pero **sin pieza propia**, para no contarlo como trabajo pendiente:
 * - `en`: otra pieza hace su papel (su id). Se usa esa, esté ya construida o no.
 * - `espera`: nadie la usa; se construye cuando una pantalla la pida. Dice por qué.
 */
/** @type {Readonly<Record<string, { en: string } | { espera: string }>>} */
export const SIN_PIEZA_PROPIA = {
  // Esqueleto
  "admin-shell": { en: "thema-mobile-tab-bar" },
  "app-header": { en: "screen-header" },
  "page-shell": { en: "module-shell" },
  "side-panel-shell": { en: "screen-header" },
  "drawer-shell": { en: "bottom-sheet" },
  "modal-shell": { en: "bottom-sheet" },
  dialog: { en: "bottom-sheet" },
  sheet: { en: "bottom-sheet" },
  "confirm-action-popover": { en: "alert-dialog" },
  "company-menu": { en: "account-menu" },
  "tabs-nav": { en: "segmented-control" },
  // Primitivos y formularios
  sonner: { en: "thema-toaster" },
  "empty-state-action-button": { en: "button" },
  "selectable-card": { en: "card-selection" },
  "status-badge-animated": { en: "status-badge" },
  "input-group": { en: "input" },
  slider: { espera: "Ninguna pantalla lo usa" },
  "range-slider": { espera: "Ninguna pantalla lo usa" },
  // Fechas
  calendar: { en: "date-picker" },
  "date-filter-bar": { en: "date-range-picker" },
  "period-selector": { en: "date-range-picker" },
  "month-picker": { espera: "Ninguna pantalla lo usa" },
  "quarter-selector": { espera: "Ninguna pantalla lo usa" },
  // Datos y paneles
  "donut-chart": { en: "composition-donut" },
  "kpi-card": { en: "metric-card" },
  "line-chart": { en: "area-chart" },
  "drawer-action-rail": { en: "keyboard-footer" },
  "rail-overflow-menu": { en: "dropdown-menu" },
  "thema-carousel": { en: "carousel" },
  "activity-dropdown": { en: "accordion" },
  // Chat, avisos y atmósfera
  "ai-loader": { en: "ai-analyzing-state" },
  "chat-panel": { en: "chat-screen" },
  "feedback-launcher": { en: "feedback-campaign" },
  reveal: { en: "enter" },
};
