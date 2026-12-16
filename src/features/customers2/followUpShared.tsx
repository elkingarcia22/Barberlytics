import type { DataListView } from "@/components/blocks";
import type { RailActionSpec } from "@/components/action-rail";

/**
 * Las vistas «Por hacer» · «Resultados» de Seguimiento: las dos tablas las llevan en su cabecera, entre el buscador
 * y los filtros (ver `DataListBlock`), con el mismo título, así nada se mueve al cambiar de una a otra.
 */
export interface FollowUpViewProps {
  views: readonly DataListView[];
  view: string;
  onViewChange: (id: string) => void;
  viewsLabel: string;
  /** El título de la tabla: «Clientes en seguimiento» en Seguimiento; los momentos ponen el suyo. */
  tableTitle?: string;
  /**
   * La acción de la pantalla junto a las de la tabla. Sin ella, «Reglas del seguimiento»; Fidelización › Momentos
   * pasa su «Configurar», para no llevar a las reglas de otro módulo.
   */
  screenAction?: RailActionSpec | null;
}
