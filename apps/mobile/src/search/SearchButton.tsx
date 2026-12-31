import { router } from "expo-router";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";

/** La lupa de la cabecera: abre la búsqueda de toda la app. Dice qué busca porque la agenda, además, busca citas. */
export function SearchButton() {
  return (
    <Button variant="ghost" size="icon" aria-label="Buscar clientes y pantallas" onPress={() => router.push("/buscar")}>
      <ThemaIcon name="search" />
    </Button>
  );
}
