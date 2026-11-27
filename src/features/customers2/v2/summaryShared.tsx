import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { Button } from "@/components/ui/button";
import { PROFILE_TAB_KEYS, type ProfileTab } from "./profileTabs";

/** Abre otra pestaña de la ficha: cada bloque del Resumen lleva a la pestaña de donde sale, con todo el detalle. */
export type SummaryTabLink = (tab: ProfileTab) => void;

/** «Ver en Perfil», al pie de un bloque del Resumen. */
export function SummarySeeTab({ tab, openTab }: { tab: ProfileTab; openTab: SummaryTabLink }) {
  const t = useAppT();
  return (
    <Button size="sm" variant="ghost" className="-ml-2 mt-1 self-start" onClick={() => openTab(tab)} data-testid={`profile-summary-see-${tab}`}>
      {t("book.v2.summary.seeIn", { tab: t(PROFILE_TAB_KEYS[tab]) })} <ArrowRight />
    </Button>
  );
}
