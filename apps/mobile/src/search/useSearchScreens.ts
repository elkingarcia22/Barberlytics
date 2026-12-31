import { router } from "expo-router";

import { MOBILE_TABS, type MobileTabId } from "@/features/access/mobileTabs";
import { WEB_URL } from "~/data/webUrl";
import { tr } from "~/i18n";
import { useMoreModules } from "~/more/useMoreModules";
import { useSession } from "~/session/SessionProvider";
import type { SearchNavigateItem } from "~/vaho/search";

import { openFromSearch } from "./openFromSearch";

export const TAB_ROUTES = {
  inicio: "/inicio",
  agenda: "/agenda",
  clientes: "/clientes",
  caja: "/caja",
  cartera: "/cartera",
  pago: "/pago",
  clipper: "/clipper",
  mas: "/mas",
} as const satisfies Record<MobileTabId, string>;

/** Las pantallas que puede abrir quien mira: sus pestañas y lo que tiene en «Más». */
export function useSearchScreens(): readonly SearchNavigateItem[] {
  const { tabs } = useSession();
  const { business, clients, web } = useMoreModules(WEB_URL);
  const more = tr(MOBILE_TABS.mas.label);
  return [
    ...tabs.map((tab) => ({ id: `tab-${tab.id}`, path: [tr(tab.label)], onSelect: () => openFromSearch(() => router.navigate(TAB_ROUTES[tab.id])) })),
    { id: "cuenta", path: [more, "Tu cuenta"], onSelect: () => openFromSearch(() => router.push("/cuenta")) },
    ...[...business, ...clients].map(({ id, title, open }) => ({ id: `mas-${id}`, path: [more, title], onSelect: () => openFromSearch(open) })),
    // Estas se abren en el navegador: la búsqueda se queda donde estaba.
    ...web.map(({ id, title, open }) => ({ id: `web-${id}`, path: [more, "En la web", title], onSelect: open })),
  ];
}
