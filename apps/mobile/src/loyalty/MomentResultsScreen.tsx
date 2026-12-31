import { FollowUpScopeContext } from "~/data/followUps";
import { ResultsList } from "~/followup/ResultsList";
import { t } from "~/i18n";
import { ModuleScreen } from "~/vaho/navigation";

import { useLoyaltyAccess } from "./useLoyaltyAccess";

/** Qué pasó con cada momento: quién volvió, quién sigue en su plazo y lo que dejaron. */
export function MomentResultsScreen() {
  const { forbidden } = useLoyaltyAccess();
  if (forbidden) return <ModuleScreen title={t("book.fu.tab.results")} forbidden={forbidden} />;
  return (
    <FollowUpScopeContext.Provider value="moments">
      <ResultsList tabs={null} title={t("book.fu.tab.results")} />
    </FollowUpScopeContext.Provider>
  );
}
