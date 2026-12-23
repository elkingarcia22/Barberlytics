import type { MonthGoal } from "@/features/metrics/goalModel";
import { LoadFailure } from "~/register/LoadFailure";
import { useRegisterAccess } from "~/register/useRegisterAccess";
import { t } from "~/i18n";
import { Progress } from "~/vaho/feedback";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { setGoal } from "./homeRoutes";

/** La meta de ingresos del mes: cuánto va, si a este ritmo se llega y lo que falta por día. */
export function GoalCard({ goal, error, onRetry }: { goal: MonthGoal | undefined; error: unknown; onRetry: () => void }) {
  const { formatMoney } = useRegisterAccess();
  // Un fallo de la meta no quita el resto del día: se dice en su sitio.
  if (!goal) return error ? <LoadFailure error={error} onRetry={onRetry} /> : <InfoCardSkeleton title={t("metrics.goal.title")} rows={2} />;
  if (!goal.goal) {
    return (
      <InfoCard testID="inicio-meta" title={t("metrics.goal.setTitle")} description={`Van ${formatMoney(goal.revenue)} de ingresos este mes.`}>
        <Button variant="outline" fullWidth onPress={setGoal}>
          Poner meta
        </Button>
      </InfoCard>
    );
  }
  const percent = Math.round(goal.progress ?? 0);
  const left = Math.max(1, goal.days - goal.elapsedDays);
  const projected = formatMoney(Math.round(goal.projected));
  return (
    <InfoCard
      testID="inicio-meta"
      title={t("metrics.goal.title")}
      description={t("metrics.goal.ofGoal", { revenue: formatMoney(goal.revenue), goal: formatMoney(goal.goal.revenue) })}
      actions={
        <Button variant="ghost" size="sm" accessibilityLabel="Cambiar la meta" onPress={setGoal}>
          {t("metrics.goal.edit")}
        </Button>
      }
    >
      <Progress value={percent} label={t("metrics.goal.progressAria", { percent })} />
      <Text>{percent >= 100 ? t("metrics.goal.reached") : t(goal.onTrack ? "metrics.goal.onTrack" : "metrics.goal.behind", { projected })}</Text>
      {percent < 100 && goal.neededPerDay ? <Text variant="muted">{t("metrics.goal.perDay", { amount: formatMoney(Math.ceil(goal.neededPerDay)), count: left })}.</Text> : null}
    </InfoCard>
  );
}
