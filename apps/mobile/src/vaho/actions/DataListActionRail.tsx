import { Stack } from "expo-router";

import { selectionLabel } from "@/components/action-rail/railTiers";
import { Button } from "~/vaho/primitives";

import { ActionFab } from "./ActionFab";
import { fabActionOf, HeaderActions } from "./HeaderActions";
import { SelectionToolbar } from "./SelectionToolbar";
import { runAction, type RailAction } from "./actionTypes";

/**
 * DataListActionRail: las acciones de una pantalla con selección propia (ola G). Sin nada marcado van en
 * la cabecera; con filas marcadas, la barra de abajo las sustituye. Va como último hijo de la pantalla.
 * `DataList` ya lo trae dentro: ahí se le pasan `screenActions` y `actions`.
 */
export interface DataListActionRailProps {
  /** El título de la pantalla sin selección: la cabecera lo cambia por el recuento. */
  title: string;
  actions: readonly RailAction[];
  selectedCount: number;
  onClearSelection: () => void;
  gender?: "f" | "m";
  /** Se está editando algo en la fila: la barra se quita. */
  locked?: boolean;
  /** Sale de `useFabScroll`. */
  fabExtended?: boolean;
}

export function DataListActionRail({ title, actions, selectedCount, onClearSelection, gender = "m", locked = false, fabExtended }: DataListActionRailProps) {
  const selecting = selectedCount > 0;
  const fab = selecting ? undefined : fabActionOf(actions);
  return (
    <>
      <Stack.Screen
        options={
          // Cada clave va explícita: la navegación funde las opciones y una que falta se queda como estaba.
          selecting
            ? {
                title: selectionLabel(selectedCount, gender),
                headerRight: () => (
                  <Button variant="ghost" size="sm" onPress={onClearSelection}>
                    Listo
                  </Button>
                ),
              }
            : { title, headerRight: () => <HeaderActions actions={actions} /> }
        }
      />
      {locked ? null : <SelectionToolbar actions={actions} selectedCount={selectedCount} gender={gender} onDone={onClearSelection} />}
      {fab ? <ActionFab label={fab.label} icon={fab.icon} blockedReason={fab.blockedReason} extended={fabExtended} onPress={() => void runAction(fab)} /> : null}
    </>
  );
}
