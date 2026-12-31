import { NativeTabs } from "expo-router/native-tabs";

import { MOBILE_TABS, type MobileTabId } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { TabHeader } from "~/session/TabHeader";
import { useChatUnread } from "~/vaho/chat";
import { HeaderAccountProvider, useTabBarHidden } from "~/vaho/navigation";
import { FONT_FAMILY, useVahoTheme } from "~/vaho/theme";

/** El orbe de Clipper, con sus colores. El resto de la barra son símbolos del sistema. */
const ORB = require("../../../assets/images/tabIcons/clipper.png");

/** Arriba en la primera pantalla de cada pestaña. «Más» pone lo suyo en su `_layout`. */
const HEADER = <TabHeader />;
const ALL_TABS = Object.values(MOBILE_TABS);

/**
 * Las pestañas de abajo: las del sistema (UITabBar en iOS, Material en Android) con el tema de Vaho.
 * Están declaradas todas y cada rol enseña las suyas (`mobileTabsFor`): la de aterrizaje va primero y
 * Clipper, en el centro, con un punto cuando tiene una respuesta sin leer.
 * Los iconos de la barra son símbolos del sistema (es cromo del sistema); el contenido usa Hugeicons.
 */
export default function TabsLayout() {
  const { theme } = useVahoTheme();
  const { tabs } = useSession();
  const unread = useChatUnread();
  const hidden = useTabBarHidden();
  const visible = new Set<MobileTabId>(tabs.map((tab) => tab.id));
  // El orden de la barra es el del rol: primero las suyas, en su orden; las ocultas no se ven.
  const ordered = [...tabs, ...ALL_TABS.filter((tab) => !visible.has(tab.id))];

  return (
    <HeaderAccountProvider value={HEADER}>
      <NativeTabs
        hidden={hidden}
        backgroundColor={theme.colors.surface}
        indicatorColor={theme.colors.accent}
        iconColor={{ default: theme.colors.textMuted, selected: theme.colors.primaryText }}
        labelStyle={{ default: { fontFamily: FONT_FAMILY.medium, color: theme.colors.textMuted }, selected: { fontFamily: FONT_FAMILY.medium, color: theme.colors.primaryText } }}
      >
        {ordered.map((tab) => (
          <NativeTabs.Trigger key={tab.id} name={tab.id} hidden={!visible.has(tab.id)}>
            <NativeTabs.Trigger.Label>{tr(tab.label)}</NativeTabs.Trigger.Label>
            {tab.id === "clipper" ? <NativeTabs.Trigger.Icon src={ORB} renderingMode="original" /> : <NativeTabs.Trigger.Icon sf={tab.sf as never} md={tab.md as never} />}
            {tab.id === "clipper" ? <NativeTabs.Trigger.Badge hidden={!unread} /> : null}
          </NativeTabs.Trigger>
        ))}
      </NativeTabs>
    </HeaderAccountProvider>
  );
}
