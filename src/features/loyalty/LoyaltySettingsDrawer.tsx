import * as React from "react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { SettingsDrawer } from "@/components/blocks";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import { MomentDetail } from "@/features/customers2/FollowUpMomentDetail";
import type { LoyaltyMomentId } from "@/features/customers2/followUpMoments";
import { withOwnSenders } from "@/features/customers2/followUpRulesSummary";
import type { FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import { useFollowUpRulesQuery, useSaveFollowUpRules } from "@/features/customers2/queries";
import { useSaveSurveySettings, useSurveySettingsQuery } from "@/features/customers2/satisfaction/satisfactionQueries";
import type { SurveySettings } from "@/features/customers2/satisfaction/satisfactionTypes";
import { MomentSettings } from "./MomentSettings";
import { SETTINGS_TABS, useSettingsParam, type SettingsTab } from "./loyaltyRoutes";
import { SurveySettingsForm } from "./SurveySettingsForm";
import { surveyValid } from "./surveySettingsModel";

const TAB_KEYS = { encuesta: "loyalty.settings.tab.survey", momentos: "loyalty.settings.tab.moments" } as const;

/**
 * Fidelización › Configurar: un cajón con dos pestañas, «Encuesta» (cómo sale la encuesta de satisfacción) y
 * «Momentos» (los momentos de fidelidad, que antes estaban en las reglas del seguimiento). Cada momento se abre como
 * página del cajón, con «Volver» arriba. Guardar guarda lo que cambió en las dos y es el único botón principal.
 */
export function LoyaltySettingsDrawer() {
  const t = useAppT();
  const [tab, setTab] = useSettingsParam();
  const open = tab !== null;
  // Cerrando, se sigue viendo la pestaña de antes hasta que termina la animación.
  const [lastTab, setLastTab] = React.useState<SettingsTab>(tab ?? "encuesta");
  if (tab !== null && tab !== lastTab) setLastTab(tab);
  const shownTab = tab ?? lastTab;
  const surveyQuery = useSurveySettingsQuery(open);
  const rulesQuery = useFollowUpRulesQuery(open);
  const saveSurvey = useSaveSurveySettings();
  const saveRules = useSaveFollowUpRules();
  const savedSurvey = surveyQuery.data;
  const savedRules = React.useMemo(() => (rulesQuery.data ? withOwnSenders(rulesQuery.data) : undefined), [rulesQuery.data]);
  // Sin tocar nada, el borrador es lo guardado; al cerrar, se olvida.
  const [surveyDraft, setSurveyDraft] = React.useState<SurveySettings | null>(null);
  const [rulesDraft, setRulesDraft] = React.useState<FollowUpRulesInput | null>(null);
  const [moment, setMoment] = React.useState<LoyaltyMomentId | null>(null);
  const survey = surveyDraft ?? savedSurvey;
  const rules = rulesDraft ?? savedRules;
  const surveyDirty = surveyDraft !== null && JSON.stringify(surveyDraft) !== JSON.stringify(savedSurvey);
  const rulesDirty = rulesDraft !== null && JSON.stringify(rulesDraft) !== JSON.stringify(savedRules);
  const dirty = surveyDirty || rulesDirty;
  const pending = saveSurvey.isPending || saveRules.isPending;
  const valid = survey ? surveyValid(survey) : false;

  const reset = () => {
    setSurveyDraft(null);
    setRulesDraft(null);
    setMoment(null);
  };
  const close = () => {
    reset();
    setTab(null);
  };
  const setRule = <K extends keyof FollowUpRulesInput>(key: K, value: FollowUpRulesInput[K]) => setRulesDraft((current) => ({ ...(current ?? (savedRules as FollowUpRulesInput)), [key]: value }));
  const submit = async () => {
    try {
      await Promise.all([surveyDirty && surveyDraft ? saveSurvey.mutateAsync(surveyDraft) : null, rulesDirty && rulesDraft ? saveRules.mutateAsync(rulesDraft) : null]);
      toast.success(t("loyalty.settings.saved"));
      close();
    } catch (error) {
      toast.error(describeError(error).title, { description: describeError(error).description });
    }
  };
  const failed = surveyQuery.error ?? rulesQuery.error;

  return (
    <SettingsDrawer
      open={open}
      onClose={close}
      title={t("loyalty.settings.title")}
      description={t("loyalty.settings.description")}
      labels={{ dirty: t("loyalty.settings.dirty"), clean: t("loyalty.settings.clean"), discard: t("loyalty.settings.discard"), save: t("loyalty.settings.save") }}
      tabs={SETTINGS_TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }))}
      tab={shownTab}
      onTabChange={(next) => setTab(next as SettingsTab)}
      page={shownTab === "momentos" && moment && rules ? { title: t(REASON_KEYS[moment]), onBack: () => setMoment(null), content: <MomentDetail moment={moment} rules={rules} set={setRule} /> } : null}
      dirty={dirty}
      valid={valid}
      pending={pending}
      onSave={() => void submit()}
      onDiscard={reset}
      loading={!survey || !rules}
      error={failed && !(survey && rules) ? describeError(failed).title : undefined}
      testId="loyalty-settings"
    >
      {survey && rules && (shownTab === "encuesta" ? <SurveySettingsForm value={survey} onChange={setSurveyDraft} /> : <MomentSettings rules={rules} set={setRule} onOpen={setMoment} />)}
    </SettingsDrawer>
  );
}
