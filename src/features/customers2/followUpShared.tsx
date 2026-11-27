import type { DataListView } from "@/components/blocks";

/**
 * Las vistas «Por hacer» · «Resultados» de Seguimiento: las dos tablas las llevan en su cabecera, entre el buscador
 * y los filtros (ver `DataListBlock`), con el mismo título, así nada se mueve al cambiar de una a otra.
 */
export interface FollowUpViewProps {
  views: readonly DataListView[];
  view: string;
  onViewChange: (id: string) => void;
  viewsLabel: string;
}
