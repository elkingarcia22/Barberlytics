import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { useMoney } from "@/features/calendar/calendarFormat";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "@/features/customers2/followUpModel";
import type { MomentImpact } from "@/features/customers2/touches";
import { pct } from "@/features/marketing/campaignsModel";
import { DetailTabs, type DetailTab } from "@/components/blocks";
import type { DetailTabState } from "./OpinionDetails";
import { MIN_HELD_SAMPLE, MOMENT_GOAL_KEYS, VERDICT_VARIANT, liftOfMoment, loyaltyMomentsOf, verdictOf } from "./momentsModel";
import { StatusBadge } from "@/components/data-display";

/**
 * El detalle de «Qué momento funciona»: una pestaña por momento con lo que se escribió. Arriba lo que importa —cuántos
 * cumplieron su meta con el mensaje frente a los apartados y qué se puede decir—; debajo, con qué acción rindió más.
 */
export function MomentDetail({ items, tab, onTab }: { items: readonly MomentImpact[] } & DetailTabState) {
  const t = useAppT();
  const tabs: DetailTab[] = loyaltyMomentsOf(items).map((item) => ({
    id: item.reason,
    label: t(REASON_KEYS[item.reason]),
    count: item.sent,
    showCount: false,
    body: <MomentBody item={item} />,
  }));
  return <DetailTabs tab={tab} onTab={onTab} tabs={tabs} empty={t("loyalty.dash.momentsEmpty")} />;
}

function MomentBody({ item }: { item: MomentImpact }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const verdict = verdictOf(item);
  const lift = liftOfMoment(item);
  const foot = [
    t("loyalty.detail.momentSent", { count: formatNumber(item.sent) }),
    item.revenue !== null && item.met > 0 ? t("loyalty.moments.revenue", { amount: formatMoney(item.revenue) }) : null,
    item.measuring > 0 ? t("loyalty.moments.measuring", { count: formatNumber(item.measuring) }) : null,
  ].filter(Boolean);
  return (
    <div className="flex flex-col gap-section" data-testid={`loyalty-moment-detail-${item.reason}`}>
      <PanelCard testId="loyalty-detail-figures">
        <PanelCardHead
          eyebrow={t("loyalty.moments.withMessage")}
          title={<span className="font-display text-2xl font-semibold tabular-nums">{item.measured === 0 ? "—" : `${pct(item.met, item.measured)} %`}</span>}
          aside={
            <span className="flex flex-col items-end gap-1">
              <Text as="span" size="xs" tone="muted">
                {t("loyalty.moments.withoutMessage")}
              </Text>
              <Text as="span" weight="semibold" className="tabular-nums">
                {item.heldOutMeasured === 0 ? "—" : `${pct(item.heldOutMet, item.heldOutMeasured)} %`}
              </Text>
            </span>
          }
        />
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge vocabulary={VERDICT_VARIANT} status={verdict} label={t(`loyalty.verdict.${verdict}`, { points: lift ?? 0, count: MIN_HELD_SAMPLE })} />
          <Text as="span" size="sm" tone="muted">
            {t(MOMENT_GOAL_KEYS[item.reason], { days: item.days })}
          </Text>
        </div>
      </PanelCard>
      {item.actions.length > 0 && (
        <section className="flex flex-col gap-stack" aria-label={t("loyalty.moments.actionsAria")}>
          <Text as="h3" size="sm" weight="semibold">
            {t("loyalty.moments.actionsAria")}
          </Text>
          <ListItemGroup>
            {item.actions.map((row) => (
              <ListItem
                key={row.action}
                title={t(FOLLOW_UP_ACTION_KEYS[row.action])}
                description={t("loyalty.detail.momentActionRate", { met: formatNumber(row.met), measured: formatNumber(row.measured) })}
                meta={<span className="font-semibold tabular-nums text-text-primary">{`${pct(row.met, row.measured)} %`}</span>}
                data-testid="loyalty-moment-action"
              />
            ))}
          </ListItemGroup>
        </section>
      )}
      <Text as="p" size="xs" tone="muted">
        {foot.join(" · ")}
      </Text>
    </div>
  );
}
