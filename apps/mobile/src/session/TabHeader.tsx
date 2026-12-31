import { View } from "react-native";

import { NotificationsButton } from "~/notifications/NotificationsButton";
import { SearchButton } from "~/search/SearchButton";

import { AccountButton } from "./AccountButton";

/**
 * Lo que va arriba en la primera pantalla de cada pestaña, igual que en la web: la búsqueda, los avisos y el chip de la
 * cuenta. Sin chip en «Más», que ya empieza por la cuenta.
 */
export function TabHeader({ withAccount = true }: { withAccount?: boolean }) {
  return (
    <View className="flex-row items-center">
      <SearchButton />
      <NotificationsButton />
      {withAccount ? <AccountButton /> : null}
    </View>
  );
}
