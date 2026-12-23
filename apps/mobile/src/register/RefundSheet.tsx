import * as React from "react";
import { View } from "react-native";

import { MIN_REASON } from "@/features/transactions/registerModel";
import { refundableOf, type Account } from "@/features/transactions/types";
import { useAccounts, useRefund } from "~/data/register";
import { t } from "~/i18n";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input, NumberField } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { Checkbox, SegmentedControl } from "~/vaho/selection";

import { accountName, isRefundable } from "./accountText";
import { LoadFailure } from "./LoadFailure";
import { useRegisterAccess } from "./useRegisterAccess";

type Destination = "cash" | "card";
const DESTINATIONS: readonly { value: Destination; label: string }[] = [
  { value: "cash", label: t("transactions.refund.toCash") },
  { value: "card", label: t("transactions.refund.toCard") },
];

export function RefundSheet({ id, date }: { id: string; date: string }) {
  const { canRefund } = useRegisterAccess();
  const { data, error, refetch } = useAccounts(date);
  const account = data?.items.find((item) => item.id === id);
  if (!canRefund) return <EmptyState icon="lock" title="No tienes acceso" description="Las devoluciones las hace quien administra la barbería." />;
  if (account) return <RefundForm account={account} />;
  return (
    <View className="flex-1 bg-background p-page">
      {error && !data ? <LoadFailure error={error} onRetry={() => void refetch()} /> : data ? <EmptyState icon="cashRegister" title="No encontramos esta cuenta" /> : <InfoCardSkeleton rows={3} />}
    </View>
  );
}

/** Devolver una cuenta, entera o en parte: cuánto, a dónde vuelve y por qué. */
function RefundForm({ account }: { account: Account }) {
  const { formatMoney, moneyField } = useRegisterAccess();
  const refund = useRefund();
  const offline = useOfflineBlock("Devolver");
  const max = refundableOf(account);
  const canGiveBack = account.covered > 0 && !account.coveredReturned;
  const [amount, setAmount] = React.useState<number | null>(max);
  const [to, setTo] = React.useState<Destination>(account.method === "cash" ? "cash" : "card");
  const [givesBack, setGivesBack] = React.useState(canGiveBack);
  const [reason, setReason] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  if (!isSaved && !isRefundable(account)) return <EmptyState icon="success" title="No queda nada por devolver" description={accountName(account)} />;

  const withWallet = canGiveBack && givesBack;
  const money = amount ?? 0;
  const isTooMuch = money > max;
  const isValid = (money > 0 || withWallet) && !isTooMuch && reason.trim().length >= MIN_REASON;

  const save = async () => {
    if (isSaved || !isValid || !account.appointmentId) return;
    try {
      await refund.mutateAsync({ appointmentId: account.appointmentId, input: { amount: money, reason: reason.trim(), to, ...(withWallet ? { returnWallet: true } : {}) } });
      toast.success(t("transactions.refund.done"), { description: [money > 0 ? formatMoney(money) : null, withWallet ? t("calendar.refund.wallet.toast", { amount: formatMoney(account.covered) }) : null].filter(Boolean).join(" · ") });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet
      title={t("transactions.refund.title")}
      description={`${accountName(account)}. Lo devuelto baja lo cobrado y deja de comisionar en la nómina.`}
      submitLabel={money > 0 || !withWallet ? t("transactions.refund.confirm", { amount: formatMoney(money) }) : t("calendar.refund.wallet.only")}
      tone="danger"
      onSubmit={save}
      dirty={!isSaved && (reason !== "" || amount !== max)}
      pending={refund.isPending && !isSaved}
      disabled={isSaved || !isValid || Boolean(offline)}
      submitOnReturn={false}
    >
      {max > 0 ? (
        <>
          <Field label={t("transactions.refund.amount")} description={t("transactions.refund.amountHint", { amount: formatMoney(max) })} error={isTooMuch ? `Puedes devolver hasta ${formatMoney(max)}.` : undefined} required>
            <NumberField value={amount} onValueChange={setAmount} min={0} {...moneyField} stepper="none" />
          </Field>
          <Field label={t("transactions.refund.to")}>
            <SegmentedControl options={DESTINATIONS} value={to} onChange={(value) => setTo(value as Destination)} accessibilityLabel={t("transactions.refund.to")} />
          </Field>
        </>
      ) : null}
      {canGiveBack ? <Checkbox checked={givesBack} onCheckedChange={(checked) => setGivesBack(checked === true)} label={t("calendar.refund.wallet.give", { amount: formatMoney(account.covered) })} description={`${t("calendar.refund.wallet.hint")}.`} /> : null}
      <Field label={t("transactions.refund.reason")} description="Por ejemplo, el cliente no quedó conforme." required>
        <Input value={reason} onChangeText={setReason} testID="devolucion-motivo" />
      </Field>
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
