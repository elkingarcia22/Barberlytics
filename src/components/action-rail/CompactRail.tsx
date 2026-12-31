import { SelectionBar, type ActionFabProps } from "./ActionFab";
import { usePublishScreenMenu } from "./screenMenuStore";

/**
 * La barra de una pantalla por debajo de 1024 px. Sin nada marcado no pinta nada aquí: deja sus acciones en la fila de
 * la pantalla (`CompactActionsRow`). Con filas marcadas, la barra de selección. Con un panel encima la fila se queda en
 * su sitio —si se fuera, la pantalla de atrás saltaría y el foco no tendría a dónde volver—.
 */
export function CompactRail({ actions, selectedCount, onClearSelection, gender = "m", isBlocked }: Omit<ActionFabProps, "className"> & { isBlocked: boolean }) {
  usePublishScreenMenu(actions, selectedCount === 0);
  if (selectedCount === 0 || isBlocked) return null;
  return <SelectionBar actions={actions} count={selectedCount} onClear={onClearSelection} gender={gender} />;
}
