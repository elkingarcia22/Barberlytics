import { useRoute } from "expo-router";
import * as React from "react";
import { Platform, useWindowDimensions, View } from "react-native";

/**
 * Lo de toda la app en la cabecera: la lupa y el avatar. Lo pone el marco de las pestañas una vez y sale solo en la
 * primera pantalla de cada una; en las de adentro manda «Atrás».
 */
const HeaderAccountContext = React.createContext<React.ReactNode>(null);

export const HeaderAccountProvider = HeaderAccountContext.Provider;

/** En la pila de la pestaña: para las pantallas que no ponen cabecera propia. */
export const useTabAccount = (): React.ReactNode => React.useContext(HeaderAccountContext);

const ROOT_ROUTE = "index";

export function useHeaderAccount(): React.ReactNode {
  const account = useTabAccount();
  const { name } = useRoute();
  return name === ROOT_ROUTE ? account : null;
}

/** Lo que mide el título de una pestaña y el margen hasta el borde. */
const TITLE_WIDTH = 106;
const EDGE = 12;

/**
 * HeaderAccount: lo único que va a la derecha de la cabecera, y solo en la primera pantalla de cada pestaña: la lupa,
 * los avisos y el avatar. Lo que se hace en la pantalla va dentro de ella, en `ScreenActionsRow`.
 */
export function HeaderAccount() {
  const account = useHeaderAccount();
  const { width } = useWindowDimensions();
  if (!account) return null;
  return <View style={{ maxWidth: width - TITLE_WIDTH - EDGE, marginRight: Platform.OS === "web" ? EDGE : 0 }}>{account}</View>;
}
