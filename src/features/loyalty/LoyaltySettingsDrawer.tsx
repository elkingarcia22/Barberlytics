import * as React from "react";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Save } from "@/icons/glyphs/Save";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { ThemaTabs } from "@/components/navigation";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { TabbedDrawerSkeleton } from "@/features/customers2/loadingSilhouettes";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { REASON_KEYS } from "@/features/customers2/bookModel";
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
    <DrawerShell
      open={open}
      onOpenChange={(next) => !next && close()}
      size="3xl"
      title={t("loyalty.settings.title")}
      description={t("loyalty.settings.description")}
      actions={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-text-muted" role="status">
            {dirty ? t("loyalty.settings.dirty") : t("loyalty.settings.clean")}
          </span>
          <div className="flex gap-2">
            <Button variant="outline" disabled={!dirty || pending} onClick={reset} data-testid="loyalty-settings-discard">
              <RotateCcw /> {t("loyalty.settings.discard")}
            </Button>
            <Button disabled={!dirty || !valid || pending} onClick={() => void submit()} data-testid="loyalty-settings-save">
              <Save /> {t("loyalty.settings.save")}
            </Button>
          </div>
        </div>
      }
    >
      {survey && rules ? (
        <div className="flex min-w-0 flex-col gap-6" data-testid="loyalty-settings">
          {shownTab === "momentos" && moment ? (
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon-sm" onClick={() => setMoment(null)} aria-label={t("loyalty.settings.back")} data-testid="moment-back">
                    <ArrowLeft />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{t("loyalty.settings.back")}</TooltipContent>
              </Tooltip>
              <span className="text-sm text-text-muted">
                {t("loyalty.settings.tab.moments")} / <span className="font-medium text-text-primary">{t(REASON_KEYS[moment])}</span>
              </span>
            </div>
          ) : (
            <ThemaTabs className="mb-0 w-max shrink-0" fitContent tabs={SETTINGS_TABS.map((id) => ({ id, label: t(TAB_KEYS[id]) }))} activeTabId={shownTab} onTabChange={(next) => setTab(next as SettingsTab)} />
          )}
          {shownTab === "encuesta" ? <SurveySettingsForm value={survey} onChange={setSurveyDraft} /> : <MomentSettings rules={rules} set={setRule} open={moment} onOpen={setMoment} />}
        </div>
      ) : failed ? (
        <p className="text-sm text-destructive" role="alert">
          {describeError(failed).title}
        </p>
      ) : (
        <TabbedDrawerSkeleton body="form" rows={5} testId="loyalty-settings-loading" />
      )}
    </DrawerShell>
  );
}
