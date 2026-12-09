import type { MetricsSectionId } from "./metricsSections";

/**
 * Los filtros de Métricas (docs/CLIENTES_REDISENO.md §4.3): uno solo en la URL para todas las vistas, así al pasar de
 * Clientela a Hoy se queda lo filtrado. El servidor recorta la clientela antes de contar.
 */
export const METRICS_FILTER_PARAM = { barber: "barbero", source: "origen", stage: "etapa", service: "servicio", value: "valor" } as const;
export type MetricsFilterKey = keyof typeof METRICS_FILTER_PARAM;
export type MetricsFilters = Readonly<Record<MetricsFilterKey, string | null>>;

export const VALUE_TIERS = ["high", "mid", "low"] as const;
export const STAGES = ["new", "retained", "repeat", "vip"] as const;

export const NO_METRICS_FILTERS: MetricsFilters = { barber: null, source: null, stage: null, service: null, value: null };

export function parseMetricsFilters(params: URLSearchParams): MetricsFilters {
  const read = (key: MetricsFilterKey) => params.get(METRICS_FILTER_PARAM[key]) || null;
  const value = read("value");
  const stage = read("stage");
  return {
    // `barberoInicial` era el filtro propio de «Los nuevos»: un enlace guardado sigue sirviendo.
    barber: read("barber") ?? (params.get("barberoInicial") || null),
    source: read("source"),
    stage: stage && (STAGES as readonly string[]).includes(stage) ? stage : null,
    service: read("service"),
    value: value && (VALUE_TIERS as readonly string[]).includes(value) ? value : null,
  };
}

/** Cuántos van puestos, sin contar el barbero (que va a la vista): el número del botón «Filtros». */
export function foldedCountOf(filters: MetricsFilters): number {
  return [filters.source, filters.stage, filters.service, filters.value].filter(Boolean).length;
}

/**
 * Lo que se manda al servidor según la vista: en «Los nuevos» el barbero y el servicio son los de su primera visita
 * (con quién y con qué llegó); en el resto, su barbero y el servicio que más se hace.
 */
export function serverFiltersOf(filters: MetricsFilters, section: MetricsSectionId): Record<string, string> {
  const firstVisit = section === "nuevos";
  const out: Record<string, string> = {};
  if (filters.barber) out[firstVisit ? "primerBarbero" : "barbero"] = filters.barber;
  if (filters.service) out[firstVisit ? "primerServicio" : "servicio"] = filters.service;
  if (filters.source) out.origen = filters.source;
  if (filters.stage) out.etapa = filters.stage;
  if (filters.value) out.valor = filters.value;
  return out;
}
