import { Link } from "react-router";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { ScreenActions } from "@/components/app-shell";
import { MetricCard } from "@/components/charts";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useMoney } from "@/features/calendar/calendarFormat";
import { PARAM, STAGES, STAGE_KEYS } from "@/features/customers2/bookModel";
import { useTouchSummaryQuery } from "@/features/customers2/queries";
import type { TouchKind, TouchSummary } from "@/features/customers2/touches";
import { useLoyaltySettingsAction } from "@/features/loyalty/useLoyaltySettingsAction";
import { InfoCard } from "@/features/team/teamShared";
import { pct } from "./campaignsModel";

const KIND_LABEL: Readonly<Record<TouchKind, AppMessageKey>> = { followUp: "loyalty.all.kind.followUp", moment: "loyalty.all.kind.moment", campaign: "loyalty.all.kind.campaign" };
const KIND_HINT: Readonly<Record<TouchKind, AppMessageKey>> = { followUp: "loyalty.all.kindHint.followUp", moment: "loyalty.all.kindHint.moment", campaign: "loyalty.all.kindHint.campaign" };
const KIND_ICON = { followUp: "phone", moment: "calendar", campaign: "send" } as const;
const KIND_TONE = { followUp: "warning", moment: "brand", campaign: "positive" } as const;

/**
 * «Todo junto» de Fidelización (docs/FIDELIZACION.md): en el último año, cuánto trajo cada cosa que hacemos —el
 * seguimiento, los momentos y las campañas—, con la misma regla de la ficha; en qué etapa responde más la clientela y
 * cuántos responden a las promociones (con el enlace a la lista ya filtrada).
 */
export function AllTogetherSection() {
  const t = useAppT();
  const summary = useTouchSummaryQuery();
  const rulesAction = useLoyaltySettingsAction("encuesta");
  return (
    <>
      <QueryBoundary
        query={summary}
        loading={
          <div className="space-y-section" data-testid="all-together-loading">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
        }
      >
        {(data) => <AllTogether data={data} />}
      </QueryBoundary>
      <ScreenActions moreLabel={t("action.more")} actions={rulesAction ? [rulesAction] : []} selectedCount={0} onClearSelection={() => undefined} />
    </>
  );
}

function AllTogether({ data }: { data: TouchSummary }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const { formatNumber } = useLocale();
  const stages = STAGES.map((stage) => data.stages.find((row) => row.stage === stage)).filter((row): row is TouchSummary["stages"][number] => row !== undefined && row.touched > 0);
  const listWith = (value: string) => `/clientes?${PARAM.promo}=${value}`;
  return (
    <div className="mb-section flex flex-col gap-section" data-testid="all-together">
      <section aria-label={t("loyalty.all.kindsAria")} className="grid gap-stack md:grid-cols-3">
        {data.kinds.map((row) => (
          <MetricCard
            key={row.kind}
            label={t(KIND_LABEL[row.kind])}
            value={formatNumber(row.brought)}
            caption={t("loyalty.all.kindCaption", { touches: formatNumber(row.touches), pct: pct(row.brought, row.touches), revenue: formatMoney(row.revenue) })}
            hint={t(KIND_HINT[row.kind])}
            tone={KIND_TONE[row.kind]}
            icon={KIND_ICON[row.kind]}
          />
        ))}
      </section>
      <div className="grid gap-stack lg:grid-cols-2">
        <InfoCard title={t("loyalty.all.stagesTitle")} description={t("loyalty.all.stagesHint")}>
          <ul className="flex flex-col gap-3" data-testid="all-together-stages">
            {stages.map((row) => {
              const rate = pct(row.brought, row.touched);
              return (
                <li key={row.stage} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <Text as="span" size="sm" weight="medium">
                      {t(STAGE_KEYS[row.stage])}
                    </Text>
                    <Text as="span" size="sm" className="tabular-nums">
                      {rate}%{" "}
                      <Text as="span" size="xs" tone="muted">
                        {t("loyalty.all.stageOf", { brought: formatNumber(row.brought), touched: formatNumber(row.touched) })}
                      </Text>
                    </Text>
                  </div>
                  <Progress value={rate} aria-label={`${t(STAGE_KEYS[row.stage])}: ${rate}%`} />
                </li>
              );
            })}
          </ul>
        </InfoCard>
        <InfoCard title={t("loyalty.all.promoTitle")} description={t("loyalty.all.promoHint")}>
          <div className="grid grid-cols-2 gap-stack" data-testid="all-together-promo">
            <PromoTile label={t("book.promo.responds")} value={formatNumber(data.responds)} to={listWith("responde")} action={t("loyalty.all.seeList")} />
            <PromoTile label={t("book.promo.ignores")} value={formatNumber(data.ignores)} to={listWith("ignora")} action={t("loyalty.all.seeList")} />
          </div>
        </InfoCard>
      </div>
    </div>
  );
}

function PromoTile({ label, value, to, action }: { label: string; value: string; to: string; action: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-muted/40 p-3">
      <Text as="span" size="xs" tone="muted">
        {label}
      </Text>
      <Text as="span" size="xl" weight="semibold" className="tabular-nums">
        {value}
      </Text>
      <Button asChild variant="link" size="sm" className="h-auto self-start p-0">
        <Link to={to}>{action}</Link>
      </Button>
    </div>
  );
}
