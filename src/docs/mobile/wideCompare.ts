/**
 * Las piezas que se comparan una encima de la otra: tableros, agendas, matrices y marcos de página, que a
 * media columna no se leen. Todo lo demás —un campo, una tarjeta, una gráfica, una tabla corta— va lado a
 * lado, y si a una pieza le falta sitio, `PlatformCompare` lo mide y la apila sola. Que su ejemplo se
 * estire (`layout: "stretch"`) no la hace ancha: un campo también se estira.
 */
export const WIDE_PIECES: ReadonlySet<string> = new Set([
  // Días, horas o columnas.
  "event-calendar",
  "resource-day-grid",
  "kanban",
  "heatmap-matrix",
  "heatmap-explorer",
  "data-list-block",
  // Marcos de página y franjas que ocupan el ancho de la pantalla.
  "admin-shell",
  "app-sidebar",
  "action-rail-shell",
  "drawer-action-rail",
  "app-header",
  "header",
  "page-header",
  "page-shell",
  "resizable",
  "agent-view",
  "ai-agent-drawer",
  "thema-product-header",
  "dashboard-section",
  "metric-row",
  // La pantalla con su panel de 384 px al lado.
  "comments-panel",
  "filter-bar",
  "filter-tiles",
  // Sus rótulos van alrededor del anillo: a media columna se montan.
  "donut-chart",
]);

/** Ejemplos sueltos: varias piezas en fila, o la pieza dentro de una pantalla entera. */
export const WIDE_EXAMPLES: ReadonlySet<string> = new Set(["metric-card/pulso", "composition-donut/tres-repartos", "chat-panel/panel"]);

export function needsFullWidth(entryId: string, exampleId?: string): boolean {
  return WIDE_PIECES.has(entryId) || (exampleId !== undefined && WIDE_EXAMPLES.has(`${entryId}/${exampleId}`));
}
