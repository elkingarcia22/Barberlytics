import type * as React from "react";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { useAppT } from "@/app/i18n";
import { DashboardSection } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { PROFILE_TAB_KEYS, type ProfileTab } from "./profileTabs";

/** Abre otra pestaña de la ficha: cada bloque del Resumen lleva a la pestaña de donde sale, con todo el detalle. */
export type SummaryTabLink = (tab: ProfileTab) => void;

/** «Ver en Perfil», a la derecha del título de un bloque del Resumen (o al pie de un panel). */
export function SummarySeeTab({ tab, openTab, className }: { tab: ProfileTab; openTab: SummaryTabLink; className?: string }) {
  const t = useAppT();
  return (
    <Button size="sm" variant="ghost" className={className} onClick={() => openTab(tab)} data-testid={`profile-summary-see-${tab}`}>
      {t("book.v2.summary.seeIn", { tab: t(PROFILE_TAB_KEYS[tab]) })} <ArrowRight />
    </Button>
  );
}

/** Un bloque del Resumen como los de Métricas: un título liviano (sin línea) y, a su derecha, el camino a su pestaña. */
export function SummarySection({ title, see, openTab, testId, children }: { title: string; see?: ProfileTab; openTab: SummaryTabLink; testId?: string; children: React.ReactNode }) {
  return (
    <DashboardSection title={title} testId={testId} actions={see ? <SummarySeeTab tab={see} openTab={openTab} /> : undefined}>
      {children}
    </DashboardSection>
  );
}
