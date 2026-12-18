import * as React from "react";
import { useAppT } from "@/app/i18n";
import { REASON_KEYS } from "./bookModel";
import { loyaltyInsightOf, loyaltyRowsOf, type LoyaltyInsight, type LoyaltyWay } from "./clientLoyaltyModel";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import { useBookClientQuery, useClientTouchesQuery } from "./queries";
import { touchLogOf } from "./touches";

/** Lo que le funciona de Fidelización (momentos y campañas), para sumarlo a lo de sus seguimientos; `null` mientras llega. */
export function useClientLoyaltyInsight(clientId: string): LoyaltyInsight | null {
  const touches = useClientTouchesQuery(clientId);
  const detail = useBookClientQuery(clientId);
  const [now] = React.useState(() => new Date());
  return React.useMemo(() => {
    if (!touches.data || !detail.data) return null;
    return loyaltyInsightOf(loyaltyRowsOf(touchLogOf(detail.data.visits, touches.data.touches, now).rows));
  }, [touches.data, detail.data, now]);
}

/** Cómo se llama en pantalla cada camino: la acción, la campaña o el motivo. */
export function useLoyaltyWayName(): (way: LoyaltyWay) => string {
  const t = useAppT();
  return (way) => (way.action ? t(FOLLOW_UP_ACTION_KEYS[way.action]) : way.campaign ? t("book.mcase.wayCampaign") : way.reason ? t(REASON_KEYS[way.reason]) : t("book.touches.kind.moment"));
}
