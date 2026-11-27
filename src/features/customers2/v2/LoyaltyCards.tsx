import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { MetricCard, MetricRing, SparklineChart, useChartPalette } from "@/components/charts";
import { Skeleton } from "@/components/ui/skeleton";
import type { CustomerDetail } from "@/features/customers/types";
import { useLoyaltyNumbers, type LoyaltyNumbers } from "./loyaltyNumbers";

interface CardMoney {
  showMoney: boolean;
  formatMoney: (value: number) => string;
  className?: string;
}

export function MembershipCard({ numbers, className }: { numbers: LoyaltyNumbers; className?: string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const { membership } = numbers.data;
  return (
    <MetricCard
      className={className}
      label={t("customers.rel.membership")}
      value={membership ? `${formatNumber(membership.progress)}/${formatNumber(membership.every)}` : "—"}
      caption={
        membership
          ? membership.available > 0
            ? t("customers.rel.membershipReady", { count: membership.available, reward: membership.reward })
            : t("customers.rel.membershipLeft", { count: membership.every - membership.progress, reward: membership.reward })
          : t("book.v2.loyalty.noMembership")
      }
      icon="award"
      chart={membership ? <MetricRing value={numbers.share} color={palette.brand} label={`${formatNumber(numbers.share)}%`} ariaLabel={t("customers.rel.membershipAria", { progress: membership.progress, every: membership.every })} /> : undefined}
    />
  );
}

export function InFavorCard({ numbers, showMoney, formatMoney, className }: { numbers: LoyaltyNumbers } & CardMoney) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  return (
    <MetricCard
      className={className}
      label={t("book.v2.loyalty.inFavor")}
      value={showMoney ? formatMoney(numbers.data.credit) : formatNumber(numbers.sessions)}
      caption={showMoney ? t("book.v2.loyalty.sessionsLeft", { count: numbers.sessions }) : t("book.v2.loyalty.sessionsOnly")}
      icon="ticket"
    />
  );
}

export function BroughtCard({ numbers, showMoney, formatMoney, className }: { numbers: LoyaltyNumbers } & CardMoney) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const referral = numbers.customer.referral;
  return (
    <MetricCard
      className={className}
      label={t("customers.referral.brought")}
      value={formatNumber(referral?.referred ?? 0)}
      caption={showMoney && referral && referral.earned > 0 ? t("customers.referral.earned", { amount: formatMoney(referral.earned) }) : t("book.v2.loyalty.broughtHint")}
      icon="userAdd"
    />
  );
}

/** Cuánto se le escribe, con su línea de los últimos meses; `chartHeight` la agranda cuando la tarjeta tiene sitio. */
export function WrittenCard({ numbers, className, chartHeight = 40 }: { numbers: LoyaltyNumbers; className?: string; chartHeight?: number }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const { consent } = numbers.data;
  return (
    <MetricCard
      className={className}
      label={t("book.v2.loyalty.written")}
      value={formatNumber(numbers.written)}
      caption={consent.smsStop ? t("book.v2.loyalty.smsStop") : consent.marketing?.accepted ? t("book.v2.loyalty.promoYes") : t("book.v2.loyalty.promoNo")}
      tone={consent.smsStop ? "negative" : "brand"}
      icon="chat"
      chartPlacement="bottom"
      chart={numbers.written > 0 ? <SparklineChart data={numbers.monthly} height={chartHeight} ariaLabel={t("book.v2.loyalty.writtenTrend")} /> : undefined}
    />
  );
}

/** Las cuatro cifras de fidelidad en fila, como abren «Fidelidad y contacto». */
export function LoyaltyKpis({ customerId, customer, showMoney, formatMoney }: { customerId: string; customer: CustomerDetail | undefined; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const numbers = useLoyaltyNumbers(customerId, customer);
  if (!numbers) return <Skeleton className="h-32 w-full rounded-2xl" />;
  return (
    <section aria-label={t("book.v2.loyalty.numbers")} className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="loyalty-kpis">
      <MembershipCard numbers={numbers} />
      <InFavorCard numbers={numbers} showMoney={showMoney} formatMoney={formatMoney} />
      <BroughtCard numbers={numbers} showMoney={showMoney} formatMoney={formatMoney} />
      <WrittenCard numbers={numbers} />
    </section>
  );
}
