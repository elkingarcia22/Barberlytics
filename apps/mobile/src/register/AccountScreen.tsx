import { router, Stack, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { ACCOUNT_STATUS_HINT_KEYS, ONLINE_METHOD_KEYS, REFUND_TO_KEYS, type Account } from "@/features/transactions/types";
import { openAppointment, payAppointment } from "~/agenda/agendaRoutes";
import { clock, dateOfRoute, dayText } from "~/agenda/agendaText";
import { MoneyLine } from "~/agenda/BillLines";
import { useNow } from "~/agenda/useNow";
import { openCustomer } from "~/customers/customerRoutes";
import { DataLine } from "~/customers/DataLine";
import { useAccounts } from "~/data/register";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { ActionFooter, type FooterAction } from "~/vaho/blocks";
import { Separator, StatusBadge } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { ListItem, ListSection } from "~/vaho/lists";
import { goBack } from "~/vaho/navigation";
import { RecordScreen } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { ACCOUNT_LOOK, accountName, byNewest, isChargeable, isRefundable, methodText } from "./accountText";
import { LoadFailure } from "./LoadFailure";
import { refundAccount } from "./registerRoutes";
import { RegisterGate } from "./RegisterGate";
import { useRegisterAccess } from "./useRegisterAccess";

/** Una cuenta: qué se cobró, cómo y quién. Las flechas recorren las del día. */
export function AccountScreen() {
  return (
    <RegisterGate>
      <AccountRecord />
    </RegisterGate>
  );
}

function AccountRecord() {
  const { id, fecha } = useLocalSearchParams<{ id: string; fecha?: string }>();
  const { access } = useSession();
  const { canRefund } = useRegisterAccess();
  const now = useNow();
  const isOffline = useOnline() === false;
  const dateKey = dateOfRoute(fecha);
  const { data, error, isPending, refetch, dataUpdatedAt } = useAccounts(dateKey);
  const accounts = byNewest(data?.items ?? []);
  const account = accounts.find((item) => item.id === id);

  if (!account && !isPending) {
    return (
      <View className="flex-1 justify-center bg-background">
        <Stack.Screen options={{ title: "" }} />
        {error && !data ? (
          <LoadFailure error={error} onRetry={() => void refetch()} />
        ) : (
          <EmptyState icon="cashRegister" title="No encontramos esta cuenta" description="Puede que la cita pasara a otro día. Búscala en la agenda." action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
        )}
      </View>
    );
  }

  const actions: FooterAction[] = [];
  if (account) {
    const { appointmentId, client } = account;
    const date = account.date.slice(0, 10);
    if (appointmentId && isChargeable(account, now)) actions.push({ id: "pay", label: t("transactions.unpaid.charge"), disabled: isOffline, onSelect: () => payAppointment(appointmentId, date) });
    if (appointmentId) actions.push({ id: "appointment", label: t("transactions.detail.seeAppointment"), onSelect: () => openAppointment(appointmentId, date) });
    if (client) actions.push({ id: "client", label: t("transactions.detail.seeClient"), onSelect: () => openCustomer(access, client.id) });
    if (canRefund && isRefundable(account)) actions.push({ id: "refund", label: t("transactions.refund.title"), tone: "danger", menuOnly: true, disabled: isOffline, onSelect: () => refundAccount(account.id, dateKey) });
  }

  return (
    <RecordScreen
      ids={accounts.map((item) => item.id)}
      openId={id}
      onOpenChange={(next) => router.setParams({ id: next, fecha: dateKey })}
      title={account ? accountName(account) : "Abriendo la cuenta"}
      description={account ? [account.invoice ? t("transactions.detail.titleInvoice", { invoice: account.invoice }) : null, `${dayText(new Date(account.date), now)}, ${clock(new Date(account.date))}`].filter(Boolean).join(" · ") : undefined}
      prevLabel="Cuenta anterior"
      nextLabel="Cuenta siguiente"
      footer={actions.length ? <ActionFooter actions={actions} /> : undefined}
    >
      <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
      {account ? <AccountDetail account={account} /> : <InfoCardSkeleton rows={4} />}
    </RecordScreen>
  );
}

function AccountDetail({ account }: { account: Account }) {
  const { formatMoney } = useRegisterAccess();
  const now = useNow();
  const { split, refunds = [] } = account;
  const onlineKey = account.onlineMethod ? ONLINE_METHOD_KEYS[account.onlineMethod] : undefined;
  return (
    <>
      <InfoCard testID="cuenta-lineas" title={t("transactions.detail.lines")} actions={<StatusBadge status={account.status} vocabulary={{ [account.status]: ACCOUNT_LOOK[account.status].badge } as Record<Account["status"], typeof ACCOUNT_LOOK.open.badge>} />}>
        <View>
          {account.lines.map((line, index) => (
            <MoneyLine key={`${line.name}-${index}`} label={line.qty > 1 ? `${line.name} × ${line.qty}` : line.name} value={formatMoney(line.amount)} />
          ))}
          {account.discount ? <MoneyLine label={t("transactions.csv.discount")} value={`−${formatMoney(account.discount)}`} /> : null}
          {account.tax > 0 ? <MoneyLine label={t("transactions.detail.tax")} value={formatMoney(account.tax)} /> : null}
          {account.surcharge ? <MoneyLine label={account.surchargeName || t("transactions.detail.surcharge")} value={formatMoney(account.surcharge)} /> : null}
          <Separator />
          <MoneyLine strong label={t("transactions.column.total")} value={formatMoney(account.total)} />
          {account.prepaid ? <MoneyLine label={onlineKey ? t("transactions.detail.prepaid", { method: t(onlineKey) }) : t("transactions.csv.prepaid")} value={formatMoney(account.prepaid)} /> : null}
          {account.tip > 0 ? <MoneyLine label={t("transactions.column.tip")} value={formatMoney(account.tip)} /> : null}
          {account.refunded > 0 ? <MoneyLine label={t("transactions.detail.refunded")} value={`−${formatMoney(account.refunded)}`} /> : null}
          {account.status === "open" ? <MoneyLine strong label={t("transactions.detail.balance")} value={formatMoney(account.balance)} /> : null}
        </View>
        {account.status === "paid" ? null : <Text variant="muted">{t(ACCOUNT_STATUS_HINT_KEYS[account.status])}</Text>}
      </InfoCard>

      <InfoCard title={account.method ? "Cómo se pagó" : "Quién y cuándo"}>
        <View>
          {account.method ? <DataLine label={t("transactions.column.method")} value={split ? t("transactions.detail.split", { cash: formatMoney(split.cash), card: formatMoney(split.card) }) : methodText(account)} /> : null}
          {account.paidAt ? <DataLine label={t("transactions.detail.paidAt")} value={`${dayText(new Date(account.paidAt), now)}, ${clock(new Date(account.paidAt))}`} /> : null}
          {account.chargedBy ? <DataLine label={t("transactions.detail.chargedBy")} value={account.chargedBy} /> : null}
          {account.barber ? <DataLine label={t("transactions.column.attended")} value={account.barber} /> : null}
          <DataLine label={t("transactions.detail.reference")} value={account.reference} />
        </View>
      </InfoCard>

      {refunds.length > 0 ? (
        <ListSection title={t("transactions.refund.list")}>
          {refunds.map((item) => (
            <ListItem key={item.at} title={item.reason} description={[t(REFUND_TO_KEYS[item.to]), item.by, dayText(new Date(item.at), now)].join(" · ")} descriptionLines={2} meta={`−${formatMoney(item.amount)}`} />
          ))}
        </ListSection>
      ) : null}
    </>
  );
}
