import { View } from "react-native";

import { LOYALTY_MOMENT_IDS, momentIncluded } from "@/features/customers2/followUpMoments";
import { momentSummaryOf } from "@/features/customers2/followUpRulesText";
import { useMomentRules, useSaveSurveySettings, useSurveySettings } from "~/data/loyalty";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { useSession } from "~/session/SessionProvider";
import { OfflineBanner } from "~/vaho/device";
import { useOfflineBlock } from "~/vaho/device/network";
import { toast, toastError } from "~/vaho/feedback";
import { SettingsBlock, SettingsRow, SettingsSwitch } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ModuleScreen } from "~/vaho/navigation";

import { MOMENT_NAME } from "../loyaltyText";
import { openMomentSchedule, openMomentSettings, openSurveySettings } from "../loyaltyRoutes";
import { useLoyaltyAccess } from "../useLoyaltyAccess";
import { MOMENT_ICON, scheduleSummary, SURVEY_PART_TITLE, SURVEY_PARTS, surveySummary } from "./settingsText";

/**
 * «Configurar»: todo lo que Fidelización hace sola, con lo que tiene puesto a la vista. Cada fila abre su hoja con su
 * propio «Guardar»: en el teléfono se cambia una cosa por vez, no dos pestañas con un guardar para todo.
 */
export function LoyaltySettingsScreen() {
  const { branchError, retryBranches } = useSession();
  const { cannotConfigure } = useLoyaltyAccess();
  return (
    <ModuleScreen title={t("loyalty.settings.title")} description={t("loyalty.settings.description")} forbidden={cannotConfigure}>
      <View className="gap-section" testID="fidelizacion-ajustes">
        <OfflineBanner />
        {branchError ? (
          <LoadFailure error={branchError} onRetry={() => void retryBranches()} />
        ) : (
          <>
            <Survey />
            <Moments />
          </>
        )}
      </View>
    </ModuleScreen>
  );
}

function Survey() {
  const { data, error, refetch } = useSurveySettings();
  const save = useSaveSurveySettings();
  const offline = useOfflineBlock("Cambiar la encuesta");
  if (!data) return error ? <LoadFailure error={error} onRetry={() => void refetch()} /> : <InfoCardSkeleton rows={5} />;
  const toggle = async (enabled: boolean) => {
    const done = enabled ? "La encuesta vuelve a salir" : "La encuesta ya no sale";
    try {
      await save.mutateAsync({ ...data, enabled });
      toast.success(done);
    } catch (failure) {
      toastError(failure);
    }
  };
  return (
    <SettingsBlock title={t("loyalty.settings.tab.survey")}>
      <SettingsSwitch label={t("loyalty.survey.enabled")} hint={t("loyalty.survey.enabledHint")} checked={data.enabled} onCheckedChange={(enabled) => void toggle(enabled)} pending={save.isPending} disabled={Boolean(offline)} disabledReason={offline ?? undefined} testID="encuesta-activa" />
      {SURVEY_PARTS.map((part) => (
        <SettingsRow key={part} label={t(SURVEY_PART_TITLE[part])} hint={surveySummary(data, part)} onPress={() => openSurveySettings(part)} disabled={!data.enabled} testID={`encuesta-${part}`} />
      ))}
    </SettingsBlock>
  );
}

function Moments() {
  const { data: rules, error, refetch } = useMomentRules();
  if (!rules) return error ? <LoadFailure error={error} onRetry={() => void refetch()} /> : <InfoCardSkeleton rows={6} />;
  return (
    <>
      <SettingsBlock title={t("loyalty.settings.tab.moments")}>
        {LOYALTY_MOMENT_IDS.map((id) => (
          <SettingsRow key={id} icon={MOMENT_ICON[id]} label={t(MOMENT_NAME[id])} hint={momentIncluded(rules, id) ? momentSummaryOf(t, rules, id) : undefined} value={momentIncluded(rules, id) ? undefined : "Apagado"} onPress={() => openMomentSettings(id)} testID={`momento-${id}`} />
        ))}
      </SettingsBlock>
      <SettingsBlock title="Para todos los momentos" footer={t("loyalty.moments.settings.scheduleHint")}>
        <SettingsRow label="Horario y firma" hint={scheduleSummary(rules.moments)} onPress={openMomentSchedule} testID="momentos-horario" />
      </SettingsBlock>
    </>
  );
}
