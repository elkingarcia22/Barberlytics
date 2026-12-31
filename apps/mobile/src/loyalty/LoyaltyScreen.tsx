import * as React from "react";
import { View } from "react-native";

import { NO_SUMMARY_FILTERS } from "@/features/loyalty/summary/summaryFilters";
import { FollowUpScopeContext, useFollowUpsOnFocus } from "~/data/followUps";
import { QueueList } from "~/followup/QueueList";
import { t } from "~/i18n";
import { ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen, ThemaTabs } from "~/vaho/navigation";

import { NO_ANSWER_FILTERS } from "./answerFilters";
import { openMomentResults } from "./loyaltyRoutes";
import { LoyaltyMetrics } from "./LoyaltyMetrics";
import { SatisfactionList } from "./SatisfactionList";
import { useLoyaltyAccess } from "./useLoyaltyAccess";
import { useSettingsAction } from "./useSettingsAction";

/** Fidelización: qué opinan los clientes, los momentos de cada uno y si todo eso los trae de vuelta. */
export function LoyaltyScreen() {
  const { forbidden } = useLoyaltyAccess();
  if (forbidden) return <ModuleScreen title={t("loyalty.title")} forbidden={forbidden} />;
  return <LoyaltyHome />;
}

function LoyaltyHome() {
  const [tab, setTab] = React.useState("satisfaccion");
  // Aparte de los comunes: se conservan al ir a Métricas y volver, pero allí no cuentan.
  const [answers, setAnswers] = React.useState(NO_ANSWER_FILTERS);
  // Los mismos filtros en Satisfacción y en Métricas: así las cifras de una cuadran con la lista de la otra.
  const [filters, setFilters] = React.useState(NO_SUMMARY_FILTERS);
  const tabs = (
    <View className="px-page pt-2">
      <ThemaTabs
        aria-label={t("loyalty.title")}
        activeTabId={tab}
        onTabChange={setTab}
        tabs={[
          { id: "satisfaccion", label: t("loyalty.tab.satisfaction") },
          { id: "momentos", label: t("loyalty.tab.moments") },
          { id: "metricas", label: t("loyalty.tab.summary") },
        ]}
      />
    </View>
  );
  if (tab === "momentos") return <Moments tabs={tabs} />;
  return tab === "satisfaccion" ? <SatisfactionList tabs={tabs} filters={filters} onFilters={setFilters} answers={{ value: answers, onChange: setAnswers }} /> : <LoyaltyMetrics tabs={tabs} filters={filters} onFilters={setFilters} />;
}

/** Los momentos se atienden como el Seguimiento: la misma cola, con cumpleaños, gracias y aniversarios. */
function Moments({ tabs }: { tabs: React.ReactNode }) {
  useFollowUpsOnFocus();
  const settings = useSettingsAction();
  return (
    <FollowUpScopeContext.Provider value="moments">
      <QueueList
        title={t("loyalty.title")}
        screenActions={settings}
        tabs={
          <>
            {tabs}
            <View className="px-page">
              <ListSection>
                <NavRow title={t("book.fu.tab.results")} description="Quién volvió después de su mensaje" onPress={openMomentResults} />
              </ListSection>
            </View>
          </>
        }
      />
    </FollowUpScopeContext.Provider>
  );
}
