import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { useMoney } from "@/features/calendar/calendarFormat";
import { STAGE_KEYS } from "@/features/customers2/bookModel";
import { usePhaseDetail } from "@/features/marketing/campaignsCells";
import { PHASE_KEYS, PHASE_VARIANT, bookedRate, pct } from "@/features/marketing/campaignsModel";
import type { Campaign, CampaignInsights } from "@/features/marketing/campaigns";
import { DetailTabs, type DetailTab } from "@/components/blocks";
import type { DetailTabState } from "./OpinionDetails";
import { rankedCampaignsOf, stagesWithPeopleOf } from "./campaignsSummaryModel";
import { StatusBadge } from "@/components/data-display";

/**
 * Los cajones de las campañas en Métricas: «Qué campaña funcionó» abre una pestaña por campaña con sus cifras (y, al
 * pie, su página); «A qué etapa le funcionó», una por etapa.
 */
export function CampaignsDetail({ items, tab, onTab }: { items: readonly Campaign[] } & DetailTabState) {
  const t = useAppT();
  const tabs: DetailTab[] = rankedCampaignsOf(items).map((item) => ({ id: item.id, label: item.name, count: item.results.sent, showCount: false, body: <CampaignBody item={item} /> }));
  return <DetailTabs tab={tab} onTab={onTab} tabs={tabs} empty={t("loyalty.dash.campaignsEmpty")} />;
}

function CampaignBody({ item }: { item: Campaign }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const phaseDetail = usePhaseDetail();
  const { results } = item;
  const rows = [
    { id: "sent", label: t("campaigns.funnel.delivered"), value: formatNumber(results.sent) },
    { id: "booked", label: t("campaigns.funnel.booked"), value: formatNumber(results.bookedClients), detail: t("campaigns.extra.badge", { count: formatNumber(results.extraClients) }) },
    { id: "paid", label: t("campaigns.funnel.paid"), value: formatNumber(results.paidClients) },
    { id: "roi", label: t("campaigns.ov.roi"), value: results.roi === null || results.revenue === 0 ? "—" : t("campaigns.row.roi", { x: formatNumber(results.roi, { maximumFractionDigits: 1 }) }) },
  ];
  return (
    <div className="flex flex-col gap-section" data-testid={`loyalty-campaign-detail-${item.id}`}>
      <PanelCard testId="loyalty-detail-figures">
        <PanelCardHead
          eyebrow={t("campaigns.ov.booked")}
          title={<span className="font-display text-2xl font-semibold tabular-nums">{`${pct(results.bookedClients, results.sent)} %`}</span>}
          aside={
            <span className="flex flex-col items-end gap-1">
              <Text as="span" size="xs" tone="muted">
                {t("campaigns.ov.revenue")}
              </Text>
              <Text as="span" weight="semibold" className="tabular-nums">
                {formatMoney(results.revenue)}
              </Text>
            </span>
          }
        />
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge vocabulary={PHASE_VARIANT} status={item.phase} label={t(PHASE_KEYS[item.phase])} />
          <Text as="span" size="sm" tone="muted">
            {phaseDetail(item)}
          </Text>
        </div>
      </PanelCard>
      <ListItemGroup>
        {rows.map((row) => (
          <ListItem key={row.id} title={row.label} description={row.detail} meta={<span className="font-semibold tabular-nums text-text-primary">{row.value}</span>} />
        ))}
      </ListItemGroup>
    </div>
  );
}

/** Una pestaña por etapa: cuántos reservaron de a los que les llegó y cuántos de ellos no les tocaba volver. */
export function CampaignStagesDetail({ insights, tab, onTab }: { insights: CampaignInsights } & DetailTabState) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const tabs: DetailTab[] = stagesWithPeopleOf(insights).map((row) => ({
    id: row.stage,
    label: t(STAGE_KEYS[row.stage]),
    count: row.delivered,
    showCount: false,
    body: (
      <div className="flex flex-col gap-section" data-testid={`loyalty-campaign-stage-${row.stage}`}>
        <PanelCard testId="loyalty-detail-figures">
          <PanelCardHead
            eyebrow={t("campaigns.ov.booked")}
            title={<span className="font-display text-2xl font-semibold tabular-nums">{`${bookedRate(row)} %`}</span>}
            aside={
              <span className="flex flex-col items-end gap-1">
                <Text as="span" size="xs" tone="muted">
                  {t("loyalty.detail.stageExtra")}
                </Text>
                <Text as="span" weight="semibold" className="tabular-nums">
                  {formatNumber(row.extra)}
                </Text>
              </span>
            }
          />
          <Text as="p" size="sm" tone="muted">
            {t("loyalty.detail.stageBooked", { booked: formatNumber(row.booked), delivered: formatNumber(row.delivered) })}
          </Text>
        </PanelCard>
      </div>
    ),
  }));
  return <DetailTabs tab={tab} onTab={onTab} tabs={tabs} empty={t("loyalty.dash.campaignsEmpty")} />;
}
