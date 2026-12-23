import { Stack } from "expo-router";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { TabStack } from "~/vaho/navigation";

/** Sin avatar arriba: la cuenta es la primera tarjeta de «Más». */
export default function Layout() {
  return (
    <TabStack title={tr(MOBILE_TABS.mas.label)} account={false}>
      <Stack.Screen name="caja" options={{ title: tr(MOBILE_TABS.caja.label) }} />
    </TabStack>
  );
}
