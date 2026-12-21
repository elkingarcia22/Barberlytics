import { NativeTabs } from "expo-router/native-tabs";

import { FONT_FAMILY, useVahoTheme } from "~/vaho/theme";

/** Las pestañas de abajo: las del sistema (UITabBar en iOS, Material en Android), con el tema de Vaho. */
export function AppTabs() {
  const { theme } = useVahoTheme();

  return (
    <NativeTabs
      backgroundColor={theme.colors.surface}
      indicatorColor={theme.colors.accent}
      iconColor={{ default: theme.colors.textMuted, selected: theme.colors.primary }}
      labelStyle={{ default: { fontFamily: FONT_FAMILY.medium, color: theme.colors.textMuted }, selected: { fontFamily: FONT_FAMILY.medium, color: theme.colors.primary } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("../../assets/images/tabIcons/home.png")} renderingMode="template" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="piezas">
        <NativeTabs.Trigger.Label>Piezas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={require("../../assets/images/tabIcons/explore.png")} renderingMode="template" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
