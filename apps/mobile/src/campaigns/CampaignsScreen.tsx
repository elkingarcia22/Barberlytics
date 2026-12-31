import * as React from "react";

import { CAMPAIGN_VIEWS, hasResults, inView, sortCampaigns, VIEW_KEYS, type CampaignView } from "@/features/marketing/campaignsModel";
import type { Campaign } from "@/features/marketing/campaignTypes";
import { describeError } from "@/lib/api/errors";
import { setListOrder } from "~/customers/listOrder";
import { useCampaigns } from "~/data/campaigns";
import { t } from "~/i18n";
import { useSession } from "~/session/SessionProvider";
import { StatusBadge } from "~/vaho/data-display";
import { OfflineBanner } from "~/vaho/device";
import { EmptyState } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { DataList, type ListItemSpec } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { newCampaign, openCampaign } from "./campaignRoutes";
import { phaseDetail, PHASE_VOCABULARY } from "./campaignText";
import { useCampaignAccess } from "./useCampaignAccess";

const EMPTY: readonly never[] = [];

const campaignItem = (campaign: Campaign): ListItemSpec => {
  const { results, recipients } = campaign;
  const description = [phaseDetail(campaign), hasResults(campaign) ? t("campaigns.row.mobile", { sent: results.sent, booked: results.bookedClients }) : t("campaigns.row.people", { count: recipients })].join(" · ");
  return {
    title: campaign.name,
    description,
    "aria-label": [campaign.name, PHASE_VOCABULARY[campaign.phase].label, description].join(", "),
    descriptionLines: 2,
    badge: <StatusBadge status={campaign.phase} vocabulary={PHASE_VOCABULARY} />,
  };
};

/** Campañas: las que van a salir, las que se están midiendo y lo que dejó cada una. */
export function CampaignsScreen() {
  const { forbidden } = useCampaignAccess();
  if (forbidden) return <ModuleScreen title={t("campaigns.title")} forbidden={forbidden} />;
  return <CampaignList />;
}

function CampaignList() {
  const { status } = useSession();
  const { data, error, isPending, refetch, dataUpdatedAt } = useCampaigns();
  const [view, setView] = React.useState<CampaignView>("all");
  const loading = isPending && status !== "demo";
  const items = data?.items ?? EMPTY;
  const countOf = (value: CampaignView) => items.filter((item) => inView(item, value)).length;
  const active = countOf(view) === 0 ? "all" : view;
  const visible = sortCampaigns(items.filter((item) => inView(item, active)));

  return (
    <DataList
      title={t("campaigns.title")}
      rows={visible}
      getRowId={(campaign) => campaign.id}
      item={campaignItem}
      noun="campaña"
      gender="f"
      onRowPress={(campaign) => {
        setListOrder(visible.map(({ id }) => id));
        openCampaign(campaign.id);
      }}
      searchBy={(campaign) => [campaign.name, campaign.body, campaign.couponCode].filter(Boolean).join(" ")}
      searchPlaceholder={t("campaigns.search")}
      screenActions={[{ id: "create", label: t("campaigns.new"), icon: "plus", scope: ["screen"], primary: true, create: true, onSelect: () => newCampaign() }]}
      loading={loading}
      error={error && !data ? describeError(error).title : null}
      onRetry={() => void refetch()}
      onRefresh={() => refetch({ throwOnError: true })}
      header={
        <>
          <OfflineBanner lastSync={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} />
          {loading || items.length > 0 ? (
            <FilterTiles
                label={t("campaigns.viewsLabel")}
                loading={loading}
                value={active}
                onValueChange={setView}
                items={CAMPAIGN_VIEWS.filter((value) => value === "all" || countOf(value) > 0).map((value) => ({ value, label: t(VIEW_KEYS[value]), count: countOf(value) }))}
              />
          ) : null}
        </>
      }
      emptyState={<EmptyState icon="send" title={t("campaigns.emptyTitle")} description={t("campaigns.emptyHint")} action={<Button onPress={() => newCampaign()}>{t("campaigns.new")}</Button>} />}
    />
  );
}
