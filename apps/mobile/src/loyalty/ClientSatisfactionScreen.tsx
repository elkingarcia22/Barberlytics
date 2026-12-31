import { router, useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { breakdownOf, byBarber, byService, clientRowsOf, type ClientSatisfaction } from "@/features/customers2/satisfaction/clientSatisfaction";
import { useNow } from "~/agenda/useNow";
import { openCustomer } from "~/customers/customerRoutes";
import { shortDay } from "~/customers/customerText";
import { useListOrder } from "~/customers/listOrder";
import { useMarkRecovery, useSatisfaction } from "~/data/loyalty";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { useSession } from "~/session/SessionProvider";
import { BarList, MetricCard, SparklineChart } from "~/vaho/charts";
import { Avatar } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { useOfflineBlock } from "~/vaho/device/network";
import { EmptyState, toast, toastError } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ListSection, NavRow } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { RecordScreen } from "~/vaho/overlays";

import { starsText, trendText } from "./loyaltyText";
import { ResponseCard } from "./ResponseCard";
import { useLoyaltyAccess } from "./useLoyaltyAccess";

/** Un cliente con todo lo que calificó: lo que falta por atender arriba. Las flechas recorren la lista que se veía. */
export function ClientSatisfactionScreen() {
  const { forbidden } = useLoyaltyAccess();
  if (forbidden) return <ModuleScreen title={t("loyalty.tab.satisfaction")} forbidden={forbidden} />;
  return <ClientRecord />;
}

function ClientRecord() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, refetch, dataUpdatedAt } = useSatisfaction();
  const ids = useListOrder();
  const now = useNow();
  const [row] = clientRowsOf(data?.items.filter((item) => item.clientId === id) ?? [], now);
  return (
    <RecordScreen
      ids={ids}
      openId={id}
      onOpenChange={(next) => router.setParams({ id: next })}
      title={row?.clientName ?? t("loyalty.tab.satisfaction")}
      titleLeading={row ? <Avatar name={row.clientName} src={row.avatarUrl} /> : undefined}
      description={row ? t("book.sat.client.since", { count: row.count, date: shortDay(row.responses.at(-1)?.answeredAt ?? row.last.answeredAt) }) : undefined}
      prevLabel="Cliente anterior"
      nextLabel="Cliente siguiente"
    >
      <View className="gap-section" testID="satisfaccion-cliente">
        <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
        {row ? <ClientBody row={row} /> : data ? <EmptyState icon="star" title={t("book.sat.profile.none")} description={t("book.sat.profile.noneHint")} /> : error ? <LoadFailure error={error} onRetry={() => void refetch()} /> : <InfoCardSkeleton rows={5} />}
      </View>
    </RecordScreen>
  );
}

function ClientBody({ row }: { row: ClientSatisfaction }) {
  const { access } = useSession();
  const { canAttend } = useLoyaltyAccess();
  const mark = useMarkRecovery();
  const offline = useOfflineBlock("Reabrir");
  const reopen = async (id: string) => {
    if (offline) return void toast.info(offline);
    try {
      await mark.mutateAsync({ id, status: "open" });
      toast.success(t("book.sat.recovery.reopened"));
    } catch (failure) {
      toastError(failure);
    }
  };
  const oldestFirst = [...row.responses].reverse();
  // Lo pendiente primero; lo demás, de lo más nuevo a lo más viejo.
  const responses = [...row.responses].sort((a, b) => Number(b.recovery?.status === "open") - Number(a.recovery?.status === "open"));
  const barbers = breakdownOf(row.responses, byBarber);
  const services = breakdownOf(row.responses, byService);
  const bars = (list: typeof barbers) => list.map((item) => ({ id: item.id, label: item.label, value: item.average, meta: t("book.sat.clients.count", { count: item.count }) }));
  return (
    <>
      <MetricCard
        label={t("book.sat.client.hero")}
        value={`${starsText(row.weighted)} ★`}
        caption={row.trend === "single" ? t("book.sat.profile.single") : trendText(row)}
        hint={t("book.sat.client.weightedHint")}
        chart={oldestFirst.length > 1 ? <SparklineChart data={oldestFirst.map((item) => ({ label: shortDay(item.answeredAt), value: item.rating }))} height={56} label={t("book.sat.client.timeline")} /> : undefined}
        chartPlacement="bottom"
      />
      <View className="gap-3">
        {responses.map((item) => (
          <ResponseCard key={item.id} item={item} canAttend={canAttend} onReopen={() => void reopen(item.id)} />
        ))}
      </View>
      {barbers.length > 1 ? <BarList title={t("book.sat.client.byBarber")} items={bars(barbers)} formatValue={starsText} /> : null}
      {services.length > 1 ? <BarList title={t("book.sat.client.byService")} items={bars(services)} formatValue={starsText} /> : null}
      <ListSection>
        <NavRow title={t("book.sat.client.openProfile")} onPress={() => openCustomer(access, row.clientId)} />
      </ListSection>
    </>
  );
}
