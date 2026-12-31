import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { notBookedOf, type PersonResult } from "@/features/marketing/campaignsModel";
import { isApiError } from "@/lib/api/errors";
import { dayAndTime } from "~/customers/customerText";
import { useListOrder } from "~/customers/listOrder";
import { useCampaignDetail, useCancelCampaign } from "~/data/campaigns";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { ActionFooter, type FooterAction } from "~/vaho/blocks";
import { StatusBadge } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { useOnline } from "~/vaho/device/network";
import { EmptyState, toast, toastError } from "~/vaho/feedback";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack, ThemaTabs } from "~/vaho/navigation";
import { confirm, RecordScreen } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { CampaignData } from "./CampaignData";
import { CampaignGate } from "./CampaignGate";
import { CampaignPeople } from "./CampaignPeople";
import { newCampaign } from "./campaignRoutes";
import { phaseDetail, PHASE_VOCABULARY } from "./campaignText";

/** Una campaña: cómo le fue y qué pasó con cada persona. Las flechas recorren la lista que se veía. */
export function CampaignScreen() {
  return (
    <CampaignGate>
      <CampaignRecord />
    </CampaignGate>
  );
}

function CampaignRecord() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ids = useListOrder();
  const { data, error, refetch, dataUpdatedAt } = useCampaignDetail(id);
  const cancel = useCancelCampaign();
  const isOffline = useOnline() === false;
  const [tab, setTab] = React.useState("datos");
  const [result, setResult] = React.useState<PersonResult | "all">("all");

  const showPeople = (next: PersonResult | "all") => {
    setResult(next);
    setTab("personas");
  };
  const cancelPending = async () => {
    if (!data) return;
    const accepted = await confirm({
      title: t("campaigns.cancelConfirm.title"),
      message: t("campaigns.cancelConfirm.body", { count: data.results.scheduled }),
      confirmLabel: t("campaigns.cancel"),
      cancelLabel: t("campaigns.cancelConfirm.keep"),
      destructive: true,
    });
    if (!accepted) return;
    try {
      await cancel.mutateAsync(id);
      toast.success(t("campaigns.cancelDone"), { description: data.name });
    } catch (failure) {
      toastError(failure);
    }
  };

  const left = data ? notBookedOf(data).length : 0;
  const actions: FooterAction[] = [
    ...(left > 0 ? [{ id: "repeat", label: t("campaigns.repeat", { count: left }), disabled: isOffline, onSelect: () => newCampaign(id) }] : []),
    ...(data && data.status !== "cancelled" && data.results.scheduled > 0 ? [{ id: "cancel", label: t("campaigns.cancel"), tone: "danger" as const, menuOnly: left > 0, disabled: isOffline, onSelect: () => void cancelPending() }] : []),
  ];

  if (!data && isApiError(error) && error.status === 404) {
    return (
      <View className="flex-1 justify-center bg-background">
        <EmptyState icon="search" title={t("campaigns.page.notFound")} action={<Button variant="outline" onPress={goBack}>Volver</Button>} />
      </View>
    );
  }

  return (
    <RecordScreen
      ids={ids}
      openId={id}
      onOpenChange={(next) => {
        setResult("all");
        router.setParams({ id: next });
      }}
      title={data?.name ?? t("campaigns.panel.loading")}
      description={data ? `${dayAndTime(data.sendAt)} · ${t("campaigns.panel.by", { by: data.by })}` : undefined}
      prevLabel="Campaña anterior"
      nextLabel="Campaña siguiente"
      footer={actions.length > 0 ? <ActionFooter actions={actions} busy={cancel.isPending} moreLabel="Más acciones de la campaña" /> : undefined}
    >
      <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
      {error && !data ? (
        <LoadFailure error={error} onRetry={() => void refetch()} />
      ) : !data ? (
        <InfoCardSkeleton rows={4} />
      ) : (
        <>
          <View className="flex-row flex-wrap items-center gap-2">
            <StatusBadge status={data.phase} vocabulary={PHASE_VOCABULARY} />
            <Text variant="muted">{phaseDetail(data)}</Text>
          </View>
          <ThemaTabs
            aria-label={data.name}
            activeTabId={tab}
            onTabChange={setTab}
            tabs={[
              { id: "datos", label: "Resultados" },
              { id: "personas", label: "Personas", count: data.people.length },
            ]}
          />
          {tab === "datos" ? <CampaignData data={data} onPeople={showPeople} /> : <CampaignPeople people={data.people} result={result} onResult={setResult} />}
        </>
      )}
    </RecordScreen>
  );
}
