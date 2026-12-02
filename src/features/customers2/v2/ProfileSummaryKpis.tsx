import { useAppT } from "@/app/i18n";
import { MetricCard, SparklineChart } from "@/components/charts";
import type { ProfileStats } from "../profileStats";

/** Con cuánta antelación reserva, con su línea de las últimas reservas. */
export function LeadCard({ stats, lead, className }: { stats: ProfileStats; lead: { label: string; value: number }[]; className?: string }) {
  const t = useAppT();
  return (
    <MetricCard
      className={className}
      label={t("customers.overview.leadTime")}
      value={stats.leadTimeDays === null ? "—" : stats.leadTimeDays === 0 ? t("book.profile.sameDay") : t("book.v2.summary.leadValue", { count: stats.leadTimeDays })}
      caption={t("book.v2.summary.leadCaption", { count: lead.length })}
      icon="clock"
      chartPlacement="bottom"
      chart={lead.length > 1 ? <SparklineChart data={lead} height={40} ariaLabel={t("customers.overview.leadTime")} /> : undefined}
    />
  );
}
