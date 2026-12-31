import { createPortal } from "react-dom";
import { useT } from "@/i18n";
import { DataListActionRail, ScreenHeaderActions, useActionsPlacement, type DataListActionRailProps } from "@/components/action-rail";
import { usePageActionsHost } from "@/components/utility/pageActionsSlot";
import { ShellRailSlot } from "./shellRailSlot";

export interface ScreenActionsProps extends DataListActionRailProps {
  /** La etiqueta del «⋮» que recoge las plegadas cuando van en la cabecera. */
  moreLabel?: string;
}

/**
 * Las acciones de una pantalla, donde quien mira las quiere: en la barra flotante o en la cabecera de la página.
 *
 * Es una sola lista para las dos superficies, así que cambiar de modo no cambia cuáles hay: las mismas, con el mismo
 * reparto (principal, a la vista y plegadas) y la misma elección de «Editar acciones». En la cabecera van solo las de
 * pantalla; las de lo marcado las pone la propia tabla en su marco. Si la pantalla no tiene `PageHeader`, se quedan en
 * la barra: nunca desaparecen.
 */
export function ScreenActions({ moreLabel: moreLabelProp, ...rail }: ScreenActionsProps) {
  const t = useT();
  const moreLabel = moreLabelProp ?? t("common.moreActions");
  const [placement] = useActionsPlacement();
  const host = usePageActionsHost();
  if (placement === "inline" && host) {
    return createPortal(<ScreenHeaderActions actions={rail.actions} layoutKey={rail.layoutKey} moreLabel={moreLabel} />, host);
  }
  return (
    <ShellRailSlot>
      <DataListActionRail {...rail} />
    </ShellRailSlot>
  );
}
