import { NativeTabs } from "expo-router/native-tabs";

import { usePalette } from "@/theme/usePalette";

/** Las pestañas de abajo: las del sistema (UITabBar en iOS, Material en Android). */
export function AppTabs() {
  const palette = usePalette();

  return (
    <NativeTabs
      backgroundColor={palette.surface}
      indicatorColor={palette.background}
      labelStyle={{ selected: { color: palette.brand } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("@/assets/images/tabIcons/home.png")} renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="piezas">
        <NativeTabs.Trigger.Label>Piezas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("@/assets/images/tabIcons/explore.png")} renderingMode="template" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
