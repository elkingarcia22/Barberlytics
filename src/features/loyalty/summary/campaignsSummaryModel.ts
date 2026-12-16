import type { Campaign, CampaignInsights } from "@/features/marketing/campaigns";

/** Lo que Métricas cuenta de las campañas (`CampaignsCards`, `CampaignsDetail`). Sin JSX. */

export type CampaignStage = CampaignInsights["byStage"][number]["stage"];

/** Ya salió algo: en curso o terminada, con al menos un mensaje que llegó. */
const launched = (item: Campaign) => (item.phase === "running" || item.phase === "finished") && item.results.sent > 0;

/** Las que ya salieron, de la que más reservas trajo por mensaje a la que menos; a igual tasa, la más reciente. */
export function rankedCampaignsOf(items: readonly Campaign[]): Campaign[] {
  const rate = (item: Campaign) => item.results.bookedClients / item.results.sent;
  return items.filter(launched).sort((a, b) => rate(b) - rate(a) || Date.parse(b.sendAt) - Date.parse(a.sendAt));
}

/** Las etapas a las que les llegó alguna campaña, en el orden de `byStage`. */
export function stagesWithPeopleOf(insights: CampaignInsights): CampaignInsights["byStage"] {
  return insights.byStage.filter((row) => row.delivered > 0);
}
