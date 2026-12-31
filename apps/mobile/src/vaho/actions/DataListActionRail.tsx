import { Stack } from "expo-router";

import { selectionLabel } from "@/components/action-rail/railTiers";
import { HeaderAccount } from "~/vaho/navigation/headerAccount";
import { Button } from "~/vaho/primitives";

import { SelectionToolbar } from "./SelectionToolbar";
import type { RailAction } from "./actionTypes";

/**
 * DataListActionRail: las acciones de lo marcado en una pantalla con selección propia (ola G). Con filas marcadas, el
 * título cuenta cuántas y la barra de abajo lleva lo que se hace con ellas. Va como último hijo de la pantalla.
 * Sin nada marcado no pinta nada: las de la pantalla van arriba, en `ScreenActionsRow`.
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
}

export function DataListActionRail({ title, actions, selectedCount, onClearSelection, gender = "m", locked = false }: DataListActionRailProps) {
  const selecting = selectedCount > 0;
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
            : { title, headerRight: () => <HeaderAccount /> }
        }
      />
      {locked ? null : <SelectionToolbar actions={actions} selectedCount={selectedCount} gender={gender} onDone={onClearSelection} />}
    </>
  );
}
