import { router, useNavigation } from "expo-router";
import * as React from "react";

import { removeFilterSheet, setFilterSheet, type FilterSheetEntry } from "./filterSheetStore";

let counter = 0;

/** La hoja cuyo contenido pinta esta pantalla y sigue su estado. Devuelve la función que la abre. */
export function useLiveSheet(entry: FilterSheetEntry): () => void {
  const [id] = React.useState(() => `f${++counter}`);
  const navigation = useNavigation();
  // La pila congela la pantalla de abajo mientras la hoja está encima, y su contenido es el de esta
  // pantalla: sin congelar, cada cambio en la hoja vuelve a pintar las dos.
  React.useLayoutEffect(() => {
    navigation.setOptions({ freezeOnBlur: false });
  }, [navigation]);
  // Cada render de la pantalla deja el contenido al día en la hoja abierta.
  React.useEffect(() => {
    setFilterSheet(id, entry);
  });
  React.useEffect(() => () => removeFilterSheet(id), [id]);
  return () => router.push({ pathname: "/filtros/[id]", params: { id } });
}
