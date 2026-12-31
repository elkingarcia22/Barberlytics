import * as React from "react";
import { View } from "react-native";

import { hasHoldings, holdingsOf, loyaltyInsightOf, loyaltyRowsOf, loyaltyWayKey, type LoyaltyInsight } from "@/features/customers2/clientLoyaltyModel";
import { FOLLOW_UP_ACTION_KEYS } from "@/features/customers2/followUpModel";
import type { RelationshipHoldings } from "@/features/customers/relationshipHoldings";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import { touchLogOf, type TouchLogRow, type TouchOutcome } from "@/features/customers2/touches";
import { TOUCH_KIND_KEYS } from "@/features/customers2/touchesLabels";
import { shortDay } from "~/customers/customerText";
import { DataLine } from "~/customers/DataLine";
import { useCustomerBook, useCustomerHoldings, useCustomerTouches } from "~/data/customers";
import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { Badge, Timeline, TimelineItem, type TimelineTone } from "~/vaho/data-display";
import { Progress } from "~/vaho/feedback";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { useFollowUpAccess } from "./useFollowUpAccess";

const PAGE_SIZE = 5;

/**
 * Lo de Fidelización en el caso de un momento, en vez de sus seguimientos por ritmo: lo que tiene con la barbería, lo
 * que le funciona y lo que ya se le dio. Las cuentas son las de la web (`clientLoyaltyModel`).
 */
export function CaseLoyalty({ clientId, now }: { clientId: string; now: Date }) {
  const holdings = useCustomerHoldings(clientId);
  const touches = useCustomerTouches(clientId);
  const book = useCustomerBook(clientId);
  const visits = book.data?.visits;
  const rows = touches.data && visits ? loyaltyRowsOf(touchLogOf(visits, touches.data.touches, now).rows) : null;
  const failed = touches.data ? book.error : touches.error;
  return (
    <>
      {holdings.data ? (
        <Holdings holdings={holdingsOf(holdings.data, now)} />
      ) : holdings.error ? (
        <LoadFailure error={holdings.error} onRetry={() => void holdings.refetch()} />
      ) : (
        <InfoCardSkeleton title={t("book.mcase.holdings")} rows={2} />
      )}
      {rows ? (
        <Given rows={rows} insight={loyaltyInsightOf(rows)} cameOn={(id) => visits?.find((visit) => visit.id === id)?.start} />
      ) : failed ? (
        <LoadFailure error={failed} onRetry={() => void Promise.all([touches.refetch(), book.refetch()])} />
      ) : (
        <InfoCardSkeleton title={t("book.mcase.given")} rows={3} />
      )}
    </>
  );
}

/** Lo que todavía puede usar: es lo primero que se le recuerda. */
function Holdings({ holdings }: { holdings: RelationshipHoldings }) {
  const { showMoney, formatMoney } = useFollowUpAccess();
  const { membership, credit, packages, coupons, giftCards } = holdings;
  const amount = (value: number) => (showMoney ? formatMoney(value) : t("book.mcase.has"));
  const until = (date: string) => t("book.mcase.until", { date: shortDay(date) });
  const done = membership ? Math.min(membership.progress, membership.every) : 0;
  return (
    <InfoCard title={t("book.mcase.holdings")} description={hasHoldings(holdings) ? undefined : t("book.mcase.holdingsNone")} testID="caso-tiene">
      {membership ? (
        <View className="gap-2">
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <Text className="shrink" weight="medium">
              {t("book.mcase.membership", { reward: membership.reward })}
            </Text>
            {membership.available > 0 ? <Badge variant="positive">{t("book.mcase.membershipAvailable", { count: membership.available })}</Badge> : null}
          </View>
          <Progress value={(done / membership.every) * 100} label={t("book.mcase.membership", { reward: membership.reward })} />
          <Text variant="muted">{t("book.mcase.membershipProgress", { progress: done, every: membership.every })}</Text>
        </View>
      ) : null}
      <View>
        {credit > 0 ? <DataLine label={t("customers.rel.credit")} value={amount(credit)} /> : null}
        {packages.map((item) => (
          <DataLine key={item.id} label={item.name} value={t("book.mcase.sessions", { remaining: item.remaining, total: item.total })} detail={until(item.expiresAt)} />
        ))}
        {coupons.map((item) => (
          <DataLine key={item.code} label={t("book.mcase.coupon", { code: item.code })} value={`${item.pct} %`} detail={until(item.validTo)} />
        ))}
        {giftCards.map((item) => (
          <DataLine key={item.code} label={t("book.mcase.giftCard", { code: item.code })} value={amount(item.balance)} />
        ))}
      </View>
    </InfoCard>
  );
}

function worksText({ verdict, best, decided }: LoyaltyInsight): string {
  if (decided === 0) return t("book.mcase.givenHintNone");
  if (verdict === "works" && best) return t("book.mcase.works.works", { way: t(loyaltyWayKey(best)), brought: best.brought, tries: best.tries });
  return verdict === "nothing" ? t("book.mcase.works.nothing", { count: decided }) : t("book.mcase.works.early", { count: decided });
}

const TONE: Readonly<Record<TouchOutcome, TimelineTone>> = { brought: "positive", pending: "primary", none: "default" };

/** Cada momento y campaña del último año con lo que hizo después; encima, qué es lo que lo trae. */
function Given({ rows, insight, cameOn }: { rows: readonly TouchLogRow[]; insight: LoyaltyInsight; cameOn: (visitId: string) => string | undefined }) {
  const [shown, setShown] = React.useState(PAGE_SIZE);
  return (
    <InfoCard title={t("book.mcase.given")} description={rows.length === 0 ? t("book.mcase.givenNone") : worksText(insight)} testID="caso-fidelidad">
      {rows.length > 0 ? (
        <Timeline aria-label={t("book.mcase.given")}>
          {rows.slice(0, shown).map(({ touch, outcome, visitId }) => {
            const came = visitId ? cameOn(visitId) : undefined;
            const name = touch.kind === "campaign" ? t("book.touches.campaign", { name: touch.campaignName ?? "—" }) : t(touch.reason ? REASON_KEYS[touch.reason] : TOUCH_KIND_KEYS[touch.kind]);
            const gift = touch.couponCode ? t("book.brought.coupon", { code: touch.couponCode }) : touch.action ? t(FOLLOW_UP_ACTION_KEYS[touch.action]) : null;
            const result = came ? t("book.touches.came", { date: shortDay(came) }) : t(outcome === "pending" ? "book.touches.pending" : "book.touches.noVisit");
            return <TimelineItem key={touch.id} tone={TONE[outcome]} title={name} time={shortDay(touch.at)} description={[result, gift, touch.auto ? t("book.touches.auto") : null].filter(Boolean).join(" · ")} />;
          })}
        </Timeline>
      ) : null}
      {shown < rows.length ? (
        <Button variant="outline" onPress={() => setShown((count) => count + PAGE_SIZE)}>
          {`Ver ${Math.min(PAGE_SIZE, rows.length - shown)} más`}
        </Button>
      ) : null}
    </InfoCard>
  );
}
