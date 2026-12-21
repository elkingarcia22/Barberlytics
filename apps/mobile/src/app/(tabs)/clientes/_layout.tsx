import { MOBILE_TABS } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { TabStack } from "~/vaho/navigation";

export default function Layout() {
  return <TabStack title={tr(MOBILE_TABS.clientes.label)} />;
}
