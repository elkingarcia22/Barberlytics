/**
 * Las piezas con muchas props y sin subpiezas, repartidas por lo que se quiere resolver. Las que sí
 * tienen subpiezas (`KanbanItem.title`) no van aquí: se separan solas por su prefijo.
 *
 * Solo se nombran las props; lo que cuentan sigue en su ficha. Una prueba comprueba que existan y
 * que no falte ninguna.
 */
export type PropSections = Readonly<Record<string, readonly string[]>>;

const CHART_SECTIONS = {
  "Encabezado y pie": ["title", "description", "actions", "filters", "footer", "summary"],
  Estados: ["loading", "empty", "error"],
  Lienzo: ["height", "ariaLabel", "className", "onChartReady"],
} as const;

export const PROP_SECTIONS: Readonly<Record<string, PropSections>> = {
  "global-search": {
    "Lo que encuentra": ["objects", "navigate", "engine", "scope"],
    "Preguntar a Clipper": ["onAsk", "askHint", "askSuggestions"],
    "Antes de escribir": ["actions", "contextLabel", "recentsKey"],
    "Cómo se abre": ["variant", "hasShortcut", "hideTrigger"],
    Textos: ["placeholder", "triggerLabel", "idleHint", "mark"],
  },
  "bar-chart": { Datos: ["data", "seriesName", "horizontal", "stacked"], ...CHART_SECTIONS },
  "line-chart": { Datos: ["data", "seriesName", "smooth"], ...CHART_SECTIONS },
  "area-chart": { Datos: ["data", "seriesName", "smooth"], ...CHART_SECTIONS },
  "donut-chart": { Datos: ["data", "seriesName", "variant"], ...CHART_SECTIONS },
  "heatmap-chart": { Datos: ["xLabels", "yLabels", "data", "seriesName", "min", "max"], ...CHART_SECTIONS },
  "chart-card": {
    "Encabezado y pie": ["title", "description", "meta", "actions", "filters", "footer", "summary"],
    Gráfica: ["option", "children", "height", "ariaLabel", "className", "onChartReady"],
    Estados: ["loading", "loadingShape", "empty", "error"],
  },
  "heatmap-explorer": {
    Datos: ["columns", "rows", "bands", "totalColumn", "formatValue"],
    Textos: ["title", "description", "caption", "rowHeaderLabel", "legendDescription"],
    "Lo que se puede hacer": ["actions", "applied", "expandable", "defaultExpanded", "highlightableRows", "onCellClick"],
    "Estados y otras": ["empty", "…", "data-testid"],
  },
  "metric-card": {
    "La cifra": ["label", "value", "caption", "hint", "tone", "icon"],
    Comparación: ["delta", "deltaLabel", "deltaTone"],
    Gráfica: ["chart", "chartPlacement"],
    "Abrir el detalle": ["onOpen", "openLabel"],
    "Estados y otras": ["loading", "half", "className", "data-testid"],
  },
  "data-list-block": {
    "Las filas": ["tableId", "rows", "columns", "cells", "getRowId", "getRowLabel", "noun", "gender"],
    "Cómo se ven": ["title", "description", "showCount", "renderListItem", "DataListRowState", "renderDetail", "cells[id].foot", "fit", "fitMinWidth"],
    "Buscar, filtrar y vistas": ["searchBy", "searchPlaceholder", "filters", "filterCount", "views", "view", "onViewChange", "viewsVariant", "viewsLabel"],
    "Selección y acciones": ["selectable", "selected", "onSelectedChange", "recordActions", "onActionsPlacementChange", "actions", "hostsScreenActions"],
    "Servidor y estados": ["server", "pageSize", "loading", "emptyState", "noMatch"],
  },
  "detail-drawer": {
    Abrir: ["open", "onClose", "loading", "empty"],
    Cabecera: ["title", "description", "leading", "hero"],
    Cuerpo: ["tabs", "tab / onTabChange", "subpage"],
    Pie: ["destination", "moreDestinations", "moreLabel", "actions"],
    Pruebas: ["testId"],
  },
  "form-drawer": {
    Abrir: ["open", "onClose", "as", "size"],
    Textos: ["title", "description", "submitLabel", "submitIcon", "cancelLabel"],
    Enviar: ["onSubmit", "formId", "disabled", "pending", "dirty", "tone"],
    "Contenido y pruebas": ["children", "testId", "submitTestId"],
  },
  "settings-drawer": {
    Abrir: ["open", "onClose", "size"],
    "Cabecera y pestañas": ["title", "description", "tabs", "tab / onTabChange", "page"],
    Guardar: ["dirty", "valid", "pending", "onSave / onDiscard", "labels"],
    Estados: ["loading", "error"],
    "Contenido y pruebas": ["children", "testId"],
    "SettingsDrawerSection y fila": ["hint", "badge", "items", "onOpen"],
  },
  "task-panel": {
    Abrir: ["open", "onOpenChange", "size", "loading"],
    "La tarjeta": ["title", "head", "tone", "children", "subpage"],
    "Total y botón": ["summary", "action", "secondary"],
    "En pantalla chica": ["compactAs", "compactCancelLabel", "closeDisabled", "confirmDiscard"],
    Pruebas: ["testId", "cardTestId"],
  },
  "picker-field": {
    "El campo": ["field", "open", "onOpenChange", "children"],
    "La lista": ["list", "options", "multiple", "value", "onPick", "search", "summary"],
    "La página": ["title", "description", "note", "done", "footer", "onClose"],
  },
  "chat-composer": {
    Escribir: ["value / onChange", "onSend", "placeholder", "disabled", "autoFocus", "inputRef"],
    Contexto: ["news", "contextChip", "onRemoveContext", "connectors / onToggleConnector / onAddConnectors", "chips / onChip"],
    "Voz y archivos": ["onVoice", "attach", "attachKind", "maxFiles / maxSizeMb"],
    Aspecto: ["compact", "disclaimer"],
  },
  "date-range-picker": {
    Rango: ["value", "onChange", "minDate", "maxDate"],
    Atajos: ["presets", "preset", "onPresetChange", "presetsLabel"],
    "El campo": ["label", "description", "error", "placeholder", "disabled", "size", "locale", "className"],
  },
  "dual-date-range-picker": {
    Rango: ["startDate", "endDate", "onChange", "onApply", "minDate", "maxDate"],
    "Los dos campos": ["startLabel", "endLabel", "startPlaceholder", "endPlaceholder", "startError", "endError"],
    Abrir: ["open", "onOpenChange", "autoCloseOnStartSelect"],
    Aspecto: ["disabled", "locale", "className"],
  },
  "filter-bar": {
    Buscar: ["searchValue", "onSearchChange", "searchPlaceholder"],
    Filtros: ["filters", "activeFilters", "onClearFilters", "clearLabel", "removeLabel"],
    Encabezado: ["title", "summary", "actions", "variant"],
    "Accesibilidad y pruebas": ["aria-label", "className", "data-testid", "clearTestId"],
  },
  "drawer-shell": {
    Abrir: ["open / onOpenChange", "trigger", "modal", "onInteractOutside", "onOpenAutoFocus"],
    Contenido: ["title / description", "leading", "headerActions", "tabs", "children", "actions", "footer", "loading"],
    Aspecto: ["side", "size", "showCloseButton", "disablePadding / disableScrollbarGutter", "overlayClassName / overlayStyle", "contentStyle"],
    "En pantalla chica": ["compactAs", "compactCancelLabel", "closeDisabled", "confirmDiscard", "compactBack"],
  },
  "side-panel-shell": {
    Abrir: ["open / onOpenChange"],
    Contenido: ["title / description", "leading", "headerActions", "tabs", "children", "actions", "footer", "loading"],
    Aspecto: ["size", "showCloseButton", "disablePadding"],
    "En pantalla chica": ["compactAs", "compactCancelLabel", "closeDisabled", "confirmDiscard", "compactBack"],
  },
  "modal-shell": {
    Abrir: ["open / onOpenChange", "trigger"],
    Contenido: ["title / description", "titleLeading", "headerActions", "children", "actions", "footer"],
    Aspecto: ["size", "scroll", "showCloseButton", "showCloseButton (full)", "barra flotante (full)", "className"],
    "En pantalla chica": ["compactCancelLabel", "closeDisabled", "confirmDiscard"],
  },
  "resource-day-grid": {
    "El día": ["date", "resources", "events", "startHour / endHour", "slotMinutes", "now"],
    Tocar: ["onSlotClick", "onEventClick", "eventActions", "resourceActions", "onResourceClick"],
    Arrastrar: ["onEventMove", "onEventResize", "dragMinutes", "validateDrop", "onDropRejected", "onEventDropOut", "dropOutLabel", "onEventDropIn", "dropInRef"],
    Medidas: ["slotHeight", "columnWidths", "minColumnWidth", "onColumnResize", "height", "fill", "edgeToEdge"],
  },
  "upload-zone": {
    Archivos: ["value", "onChange", "multiple"],
    "Qué se admite": ["accept", "maxFiles", "maxSizeMB", "validate"],
    Textos: ["label", "description", "idleText", "tapText", "activeText", "error"],
    Aspecto: ["isAI", "disabled", "className"],
  },
};
