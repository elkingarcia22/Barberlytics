import { Stack } from "expo-router";

import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { screenHeaderOptions } from "~/vaho/navigation";
import { useVahoTheme } from "~/vaho/theme";

/** Clipper es la pestaña del centro: el hilo y las conversaciones anteriores. La voz se abre encima de todo (`/voz`). */
export default function AgentLayout() {
  const { theme } = useVahoTheme();
  return (
    <Stack screenOptions={screenHeaderOptions(theme, { large: false })}>
      <Stack.Screen name="index" options={{ title: tr(MOBILE_TABS.clipper.label) }} />
      <Stack.Screen name="historial" options={{ title: "Conversaciones" }} />
    </Stack>
  );
}
