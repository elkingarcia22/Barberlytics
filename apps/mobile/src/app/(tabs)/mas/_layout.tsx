import { Stack } from "expo-router";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { HeaderAccountProvider, TabStack } from "~/vaho/navigation";

/** Se entre por donde se entre (Inicio, un atajo), «Atrás» vuelve a «Más». */
export const unstable_settings = { initialRouteName: "index" };

/** Sin avatar arriba: la cuenta es la primera tarjeta de «Más». */
export default function Layout() {
  return (
    <HeaderAccountProvider value={null}>
      <TabStack title={tr(MOBILE_TABS.mas.label)}>
        <Stack.Screen name="caja/index" options={{ title: tr(MOBILE_TABS.caja.label) }} />
      </TabStack>
    </HeaderAccountProvider>
  );
}
