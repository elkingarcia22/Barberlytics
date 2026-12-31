import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { TabStack } from "~/vaho/navigation";

/** Debajo de una ficha abierta desde fuera (la búsqueda, un enlace) queda la lista: «Atrás» lleva a ella. */
export const unstable_settings = { anchor: "index" };

export default function Layout() {
  return <TabStack title={tr(MOBILE_TABS.clientes.label)} />;
}
