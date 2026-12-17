import * as React from "react";
import { Gift } from "@/icons/glyphs/Gift";
import { Lightbulb } from "@/icons/glyphs/Lightbulb";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerSection } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { useCustomerRelationship } from "@/features/customers/relationship";
import { REASON_KEYS } from "./bookModel";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import { hasHoldings, holdingsOf, loyaltyInsightOf, loyaltyRowsOf, type LoyaltyHoldings, type LoyaltyInsight, type LoyaltyWay } from "./clientLoyaltyModel";
import { useBookClientQuery, useClientTouchesQuery } from "./queries";
import { touchLogOf, type TouchLogRow } from "./touches";
import { TouchRow } from "./v2/ProfileTouches";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/** Una sección del panel mientras llega lo suyo: su chip, título y explicación; las filas en skeleton. */
function SectionPending({ rows, ...section }: Pick<React.ComponentProps<typeof DrawerSection>, "icon" | "tone" | "title" | "hint"> & { rows: number }) {
  return (
    <DrawerSection {...section}>
      <LoadingRegion>
        <SkeletonList rows={rows} avatar={false} />
      </LoadingRegion>
    </DrawerSection>
  );
}

/**
 * Lo de Fidelización en el panel del caso de un momento, en vez de sus seguimientos por ritmo:
 * - **Lo que tiene con la barbería**: membresía, saldo, paquetes, cupones y tarjetas de regalo que todavía sirven.
 * - **Lo que le funciona**: de los momentos y campañas que le llegaron, qué lo trajo.
 * - **Lo que le ha dado Fidelización**: cada momento y campaña del último año, con lo que hizo después.
 */
export function ClientLoyalty({ clientId }: { clientId: string }) {
  const t = useAppT();
  const relationship = useCustomerRelationship(clientId);
  const touches = useClientTouchesQuery(clientId);
  const detail = useBookClientQuery(clientId);
  const [now] = React.useState(() => new Date());
  const visits = React.useMemo(() => detail.data?.visits ?? [], [detail.data]);
  const rows = React.useMemo(() => (touches.data && detail.data ? loyaltyRowsOf(touchLogOf(visits, touches.data.touches, now).rows) : null), [touches.data, detail.data, visits, now]);
  const insight = React.useMemo(() => (rows ? loyaltyInsightOf(rows) : null), [rows]);
  return (
    <>
      {relationship.data ? <Holdings holdings={holdingsOf(relationship.data, now)} /> : <SectionPending icon={Gift} tone="brand" title={t("book.mcase.holdings")} hint={t("book.mcase.holdingsHint")} rows={2} />}
      {rows && insight ? (
        <>
          <Works insight={insight} />
          <Given rows={rows} insight={insight} visits={visits} />
        </>
      ) : (
        <SectionPending icon={Lightbulb} tone="brand" title={t("book.case.works")} hint={t("book.mcase.works.hint")} rows={3} />
      )}
    </>
  );
}

/* --- Lo que tiene con la barbería --- */

/** «Lo que tiene con la barbería» por sí sola, con su espera: la usa también el panel del caso de Seguimiento. */
export function ClientHoldingsSection({ clientId }: { clientId: string }) {
  const t = useAppT();
  const relationship = useCustomerRelationship(clientId);
  const [now] = React.useState(() => new Date());
  if (!relationship.data) return <SectionPending icon={Gift} tone="brand" title={t("book.mcase.holdings")} hint={t("book.mcase.holdingsHint")} rows={2} />;
  return <Holdings holdings={holdingsOf(relationship.data, now)} />;
}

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

function Holdings({ holdings }: { holdings: LoyaltyHoldings }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const formatMoney = useMoney();
  const { showMoney } = useCustomerPermissions();
  const { membership } = holdings;
  return (
    <DrawerSection icon={Gift} tone="brand" title={t("book.mcase.holdings")} hint={t("book.mcase.holdingsHint")}>
      <div className="flex flex-col gap-4" data-testid="moment-case-holdings">
        {!hasHoldings(holdings) ? (
          <Text size="sm" tone="muted">
            {t("book.mcase.holdingsNone")}
          </Text>
        ) : (
          <>
            {membership && (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <Text size="sm" weight="medium">
                    {t("book.mcase.membership", { reward: membership.reward })}
                  </Text>
                  <Text size="sm" weight="semibold" className="tabular-nums">
                    {t("book.mcase.membershipProgress", { progress: formatNumber(Math.min(membership.progress, membership.every)), every: formatNumber(membership.every) })}
                  </Text>
                </div>
                <Progress value={(Math.min(membership.progress, membership.every) / membership.every) * 100} aria-label={t("book.mcase.membership", { reward: membership.reward })} />
                {membership.available > 0 && (
                  <Badge variant="positive" className="self-start">
                    {t("book.mcase.membershipAvailable", { count: formatNumber(membership.available) })}
                  </Badge>
                )}
              </div>
            )}
            <dl className="flex flex-col divide-y divide-border-subtle">
              {holdings.credit > 0 && <Holding label={t("customers.rel.credit")} value={showMoney ? formatMoney(holdings.credit) : t("book.mcase.has")} />}
              {holdings.packages.map((item) => (
                <Holding key={item.id} label={item.name} value={t("book.mcase.sessions", { remaining: formatNumber(item.remaining), total: formatNumber(item.total) })} detail={t("book.mcase.until", { date: formatDate(new Date(item.expiresAt), DAY) })} />
              ))}
              {holdings.coupons.map((item) => (
                <Holding key={item.code} label={t("book.mcase.coupon", { code: item.code })} value={`${formatNumber(item.pct)} %`} detail={t("book.mcase.until", { date: formatDate(new Date(item.validTo), DAY) })} />
              ))}
              {holdings.giftCards.map((item) => (
                <Holding key={item.code} label={t("book.mcase.giftCard", { code: item.code })} value={showMoney ? formatMoney(item.balance) : t("book.mcase.has")} />
              ))}
            </dl>
          </>
        )}
      </div>
    </DrawerSection>
  );
}

function Holding({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 first:pt-0 last:pb-0">
      <dt className="min-w-0">
        <Text as="span" size="sm">
          {label}
        </Text>
        {detail && (
          <Text as="span" size="xs" tone="muted" className="ml-2">
            {detail}
          </Text>
        )}
      </dt>
      <Text as="dd" size="sm" weight="semibold" className="shrink-0 tabular-nums">
        {value}
      </Text>
    </div>
  );
}

/* --- Lo que le funciona --- */

export function useLoyaltyWayName(): (way: LoyaltyWay) => string {
  const t = useAppT();
  return (way) => (way.action ? t(FOLLOW_UP_ACTION_KEYS[way.action]) : way.campaign ? t("book.mcase.wayCampaign") : way.reason ? t(REASON_KEYS[way.reason]) : t("book.touches.kind.moment"));
}

function Works({ insight }: { insight: LoyaltyInsight }) {
  const t = useAppT();
  const wayName = useLoyaltyWayName();
  /* Sin nada cerrado todavía no hay nada que contar: lo que le llegó se ve debajo. */
  if (insight.verdict === "none" || insight.decided === 0) return null;
  const verdict =
    insight.verdict === "early"
      ? t("book.mcase.works.early", { count: insight.decided })
      : insight.verdict === "works" && insight.best
        ? t("book.mcase.works.works", { way: wayName(insight.best), brought: insight.best.brought, tries: insight.best.tries })
        : t("book.mcase.works.nothing", { count: insight.decided });
  const tone = insight.verdict === "works" ? "positive" : insight.verdict === "nothing" ? "warning" : "neutral";
  return (
    <DrawerSection icon={Lightbulb} tone={tone} title={t("book.case.works")} hint={t("book.mcase.works.hint")}>
      <div className="flex flex-col gap-4" data-testid="moment-case-works" data-verdict={insight.verdict}>
        <Text size="sm" weight="medium">
          {verdict}
        </Text>
        {insight.ways.length > 0 && (
          <ul className="flex flex-col gap-2.5">
            {insight.ways.map((way) => (
              <li key={way.key} className="flex items-center gap-3">
                <Text size="sm" className="w-36 shrink-0 truncate">
                  {wayName(way)}
                </Text>
                <Progress value={(way.brought / way.tries) * 100} className="flex-1" aria-label={wayName(way)} />
                <Text size="xs" tone="muted" className="w-12 shrink-0 text-right tabular-nums">
                  {t("book.case.works.rate", { returned: way.brought, tries: way.tries })}
                </Text>
              </li>
            ))}
          </ul>
        )}
      </div>
    </DrawerSection>
  );
}

/* --- Lo que le ha dado Fidelización --- */

function Given({ rows, insight, visits }: { rows: readonly TouchLogRow[]; insight: LoyaltyInsight; visits: React.ComponentProps<typeof TouchRow>["visits"] }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <DrawerSection
      icon={Sparkles}
      tone="neutral"
      title={t("book.mcase.given")}
      hint={insight.decided > 0 ? t("book.mcase.givenHint", { brought: formatNumber(insight.brought), decided: formatNumber(insight.decided) }) : t("book.mcase.givenHintNone")}
      badge={rows.length > 0 ? String(rows.length) : undefined}
    >
      <div data-testid="moment-case-given">
        {rows.length === 0 ? (
          <Text size="sm" tone="muted">
            {t("book.mcase.givenNone")}
          </Text>
        ) : (
          <ListItemGroup>
            {rows.map((row) => (
              <TouchRow key={row.touch.id} row={row} visits={visits} />
            ))}
          </ListItemGroup>
        )}
      </div>
    </DrawerSection>
  );
}
