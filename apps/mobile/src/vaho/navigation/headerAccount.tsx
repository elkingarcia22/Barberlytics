import { useRoute } from "expo-router";
import * as React from "react";

/**
 * El avatar de la cabecera. Lo pone el marco de las pestañas una vez y sale solo en la primera pantalla de
 * cada una; en las de adentro manda «Atrás».
 */
const HeaderAccountContext = React.createContext<React.ReactNode>(null);

export const HeaderAccountProvider = HeaderAccountContext.Provider;

/** En la pila de la pestaña: para las pantallas que no ponen acciones. */
export const useTabAccount = (): React.ReactNode => React.useContext(HeaderAccountContext);

const ROOT_ROUTE = "index";

export function useHeaderAccount(): React.ReactNode {
  const account = useTabAccount();
  const { name } = useRoute();
  return name === ROOT_ROUTE ? account : null;
}
