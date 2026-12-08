/** Las vistas de Métricas, en `?seccion=`. */
export const METRICS_SECTIONS = ["clientela", "hoy", "nuevos", "camino", "barberos", "seguimiento"] as const;
export type MetricsSectionId = (typeof METRICS_SECTIONS)[number];
