import * as React from "react";
import { View } from "react-native";

import { couponUseOf, cumulativeOf, FUNNEL_KEYS, replySpeedsOf, REPLY_SPEEDS, SPEED_KEYS, stagesOf } from "@/features/marketing/campaignPageModel";
import { countByResult, funnelOf, hasResults, pct, PERSON_KEYS, PERSON_RESULTS, rhythmSplitOf, type PersonResult } from "@/features/marketing/campaignsModel";
import type { CampaignDetail } from "@/features/marketing/campaignTypes";
import { DataLine } from "~/customers/DataLine";
import { moneyText, numberText, STAGE_VOCABULARY } from "~/customers/customerText";
import { t } from "~/i18n";
import { MetricRow } from "~/vaho/blocks";
import { BarList, ChartCard, CompositionDonut } from "~/vaho/charts";
import type { ChartTone } from "@/lib/charts/spec";
import { InfoCard } from "~/vaho/layout";
import { Text } from "~/vaho/typography";

import { costText, excludedLines, phaseDetail, rateText } from "./campaignText";

const RESULT_TONE: Readonly<Record<PersonResult, ChartTone>> = { paid: "positive", booked: "brand", replied: "warning", noReply: "neutral", failed: "negative", pending: "neutral", cancelled: "neutral" };

/** Los datos de una campaña. Antes de salir, lo que se sabe: a cuántos les llegará, a quiénes no y lo que cuesta. */
export function CampaignData({ data, onPeople }: { data: CampaignDetail; onPeople: (result: PersonResult) => void }) {
  const isOut = hasResults(data);
  return (
    <>
      {isOut ? <Outcome data={data} /> : <Upcoming data={data} />}
      {data.phase === "running" ? <Text variant="muted">{t("campaigns.panel.measuring", { day: data.windowDay })}</Text> : null}
      {isOut ? <Results data={data} onPeople={onPeople} /> : null}
      <Excluded data={data} />
      <InfoCard title={t("campaigns.message.title")}>
        <Text>{data.body}</Text>
        <View>
          <DataLine label={t("campaigns.message.coupon")} value={data.couponCode ? t("campaigns.message.couponUses", { code: data.couponCode, count: data.results.couponUses }) : t("campaigns.message.noCoupon")} />
          <DataLine label={t("campaigns.message.cost")} value={costText(data.results.cost)} />
        </View>
      </InfoCard>
    </>
  );
}

function Outcome({ data: { results } }: { data: CampaignDetail }) {
  return (
    <MetricRow
      label={t("campaigns.page.numbers")}
      items={[
        { label: t("campaigns.ov.booked"), value: `${pct(results.bookedClients, results.sent)} %`, caption: t("campaigns.ov.bookedOf", { booked: results.bookedClients, sent: results.sent, extra: results.extraClients }), hint: t("campaigns.ov.bookedHint"), icon: "calendar" },
        { label: t("campaigns.ov.revenue"), value: moneyText(results.revenue), caption: t("campaigns.ov.revenueCaption", { count: results.paidClients }), hint: t("campaigns.ov.revenueHint"), icon: "wallet" },
        { label: t("campaigns.ov.roi"), value: results.roi === null || results.revenue === 0 ? null : t("campaigns.row.roi", { x: numberText(results.roi) }), caption: t("campaigns.ov.roiCaption", { cost: costText(results.cost) }), hint: t("campaigns.ov.roiHint"), icon: "trendUp" },
      ]}
    />
  );
}

function Upcoming({ data }: { data: CampaignDetail }) {
  const out = excludedLines(data.excluded).reduce((sum, { count }) => sum + count, 0);
  return (
    <MetricRow
      label={t("campaigns.page.numbers")}
      items={[
        { label: t("campaigns.page.pending"), value: data.results.scheduled, caption: phaseDetail(data), icon: "send" },
        { label: t("campaigns.funnel.chosen"), value: data.recipients + out, caption: out > 0 ? t("campaigns.page.excluded", { count: out }) : t("campaigns.page.allCan"), icon: "users" },
        { label: t("campaigns.message.cost"), value: costText(data.results.cost), caption: t("campaigns.page.costCaption"), icon: "wallet" },
      ]}
    />
  );
}

function Results({ data, onPeople }: { data: CampaignDetail; onPeople: (result: PersonResult) => void }) {
  const { people, days, results } = data;
  const counts = countByResult(people);
  const rhythm = rhythmSplitOf(people);
  const speeds = replySpeedsOf(people);
  const replied = Object.values(speeds).reduce((sum, count) => sum + count, 0);
  const stages = stagesOf(people);
  const coupon = data.couponCode ? couponUseOf(people) : null;
  return (
    <>
      <BarList title={t("campaigns.funnel.title")} description={t("campaigns.funnel.hint")} items={funnelOf(data).map(({ id, value, of }) => ({ id, label: t(FUNNEL_KEYS[id]), value, meta: id === "chosen" ? undefined : `${pct(value, of)} %` }))} />
      <CompositionDonut
        title={t("campaigns.results.title")}
        description={t("campaigns.results.hint")}
        slices={PERSON_RESULTS.filter((id) => (counts.get(id) ?? 0) > 0).map((id) => ({ id, label: t(PERSON_KEYS[id]), value: counts.get(id) ?? 0, tone: RESULT_TONE[id] }))}
        center={{ value: String(people.length), label: t("campaigns.results.center") }}
        onItemPress={(id) => onPeople(id as PersonResult)}
      />
      {results.bookings > 0 ? (
        <ChartCard
          title={t("campaigns.days.title")}
          spec={{
            categories: days.map(({ day }) => String(day)),
            series: [
              { id: "booked", label: t("campaigns.days.series"), kind: "bar", values: days.map(({ booked }) => booked) },
              { id: "total", label: t("campaigns.days.total"), kind: "line", values: cumulativeOf(days) },
            ],
            summary: t("campaigns.days.hintTotal", { count: results.bookings }),
          }}
        />
      ) : null}
      <InfoCard title={t("campaigns.extra.title")} description={extraText(results.bookedClients, results.extraClients)}>
        <View>
          <DataLine label={t("campaigns.ins.notDue")} value={rateText(rhythm.notDue)} />
          <DataLine label={t("campaigns.ins.due")} value={rateText(rhythm.due)} />
        </View>
      </InfoCard>
      {stages.length > 0 ? (
        <BarList title={t("campaigns.stages.title")} description={t("campaigns.stages.hint")} formatValue={(value) => `${value} %`} items={stages.map(({ stage, rate, booked, delivered }) => ({ id: stage, label: STAGE_VOCABULARY[stage].label ?? stage, value: rate, meta: t("campaigns.stages.meta", { booked, delivered }) }))} />
      ) : null}
      {replied > 0 ? <BarList title={t("campaigns.speed.title")} description={t("campaigns.speed.hint", { count: replied })} items={REPLY_SPEEDS.map((id) => ({ id, label: t(SPEED_KEYS[id]), value: speeds[id] }))} /> : null}
      {coupon && coupon.booked > 0 ? (
        <InfoCard title={t("campaigns.coupon.title", { code: data.couponCode ?? "" })} description={t("campaigns.coupon.center", { used: coupon.used, booked: coupon.booked })}>
          <View>
            {coupon.ticketWith !== null ? <DataLine label={t("campaigns.coupon.ticketWith")} value={moneyText(coupon.ticketWith)} /> : null}
            {coupon.ticketWithout !== null ? <DataLine label={t("campaigns.coupon.ticketWithout")} value={moneyText(coupon.ticketWithout)} /> : null}
          </View>
        </InfoCard>
      ) : null}
    </>
  );
}

/** De los elegidos, quiénes se quedan fuera y por qué. */
function Excluded({ data }: { data: CampaignDetail }) {
  const lines = excludedLines(data.excluded);
  if (lines.length === 0) return null;
  return <BarList title="A quiénes no les llega" tone="neutral" items={lines.map(({ id, label, count }) => ({ id, label, value: count }))} />;
}

/** Con una sola campaña delante: cuántos trajo ella y no su ritmo. */
function extraText(booked: number, extra: number): string {
  if (booked === 0) return t("campaigns.extra.none");
  if (extra === 0) return "A todos los que reservaron ya les tocaba volver.";
  return extra === 1 ? "1 reservó sin que le tocara volver: lo trajo la campaña." : `${extra} reservaron sin que les tocara volver: los trajo la campaña.`;
}
