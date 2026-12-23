import { format } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { useMonthGoal, useSetMonthGoal } from "~/data/goal";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { useRegisterAccess } from "~/register/useRegisterAccess";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, NumberField } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";
import type { MonthGoal } from "@/features/metrics/goalModel";

/** Poner, cambiar o quitar la meta de ingresos del mes en curso. */
export function GoalSheet() {
  const { isManager } = useRegisterAccess();
  const month = format(new Date(), "yyyy-MM");
  const { data, error, refetch } = useMonthGoal(month);
  if (!isManager) {
    return (
      <View className="flex-1 justify-center bg-background">
        <EmptyState icon="lock" title="No tienes acceso" description={t("metrics.goal.emptyHint")} action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
      </View>
    );
  }
  // El campo nace con la meta puesta: hasta que llegue no hay formulario.
  if (!data) return <View className="flex-1 justify-center bg-background p-page">{error ? <LoadFailure error={error} onRetry={() => void refetch()} /> : <InfoCardSkeleton title={t("metrics.goal.title")} rows={2} />}</View>;
  return <GoalForm goal={data} month={month} />;
}

function GoalForm({ goal, month }: { goal: MonthGoal; month: string }) {
  const { formatMoney, moneyField } = useRegisterAccess();
  const save = useSetMonthGoal(month);
  const offline = useOfflineBlock("Guardar la meta");
  const [initial] = React.useState(goal.goal?.revenue ?? null);
  const [amount, setAmount] = React.useState<number | null>(initial);
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const send = async (revenue: number | null) => {
    if (isSaved || save.isPending) return;
    await save.mutateAsync(revenue);
    toast.success(t(revenue === null ? "metrics.goal.removed" : "metrics.goal.saved"));
    setSaved(true);
  };
  const submit = async () => {
    if (!amount) return;
    try {
      await send(amount);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t(initial === null ? "metrics.goal.setTitle" : "metrics.goal.editTitle")}
      description={t("metrics.goal.formHint", { projected: formatMoney(Math.round(goal.projected)) })}
      submitLabel={t("metrics.goal.save")}
      onSubmit={submit}
      dirty={!isSaved && amount !== initial}
      pending={save.isPending && !isSaved}
      disabled={isSaved || !amount || amount === initial || Boolean(offline)}
      submitOnReturn={false}
    >
      <Field label={t("metrics.goal.amount")} required>
        <NumberField value={amount} onValueChange={setAmount} min={0} {...moneyField} stepper="none" />
      </Field>
      {initial === null ? null : (
        <Button variant="ghost" className="self-start" disabled={isSaved || save.isPending || Boolean(offline)} onPress={() => void send(null).catch(toastError)}>
          {t("metrics.goal.remove")}
        </Button>
      )}
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
