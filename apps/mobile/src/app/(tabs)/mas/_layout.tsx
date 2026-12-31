import { Stack } from "expo-router";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { t, tr } from "~/i18n";
import { TabHeader } from "~/session/TabHeader";
import { HeaderAccountProvider, TabStack } from "~/vaho/navigation";

/** Se entre por donde se entre (Inicio, un atajo), «Atrás» vuelve a «Más». */
export const unstable_settings = { initialRouteName: "index" };

const HEADER = <TabHeader withAccount={false} />;

/** La búsqueda y los avisos arriba, sin avatar: la cuenta es la primera tarjeta de «Más». */
export default function Layout() {
  return (
    <HeaderAccountProvider value={HEADER}>
      <TabStack title={tr(MOBILE_TABS.mas.label)}>
        <Stack.Screen name="caja/index" options={{ title: tr(MOBILE_TABS.caja.label) }} />
        <Stack.Screen name="metricas/index" options={{ title: t("metrics.title") }} />
        <Stack.Screen name="metricas/[tema]" options={{ title: t("metrics.title") }} />
        <Stack.Screen name="metricas/citas" options={{ title: t("metrics.kpi.appointments") }} />
        <Stack.Screen name="fidelizacion/index" options={{ title: t("loyalty.title") }} />
        <Stack.Screen name="fidelizacion/configurar" options={{ title: t("loyalty.settings.title") }} />
        <Stack.Screen name="fidelizacion/resultados" options={{ title: t("book.fu.tab.results") }} />
        <Stack.Screen name="seguimiento/index" options={{ title: t("book.fu.title") }} />
        <Stack.Screen name="campanas/index" options={{ title: t("campaigns.title") }} />
      </TabStack>
    </HeaderAccountProvider>
  );
}
