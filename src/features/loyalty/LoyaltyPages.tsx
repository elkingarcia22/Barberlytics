import * as React from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { ArrowRight } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBranchId } from "@/features/team/teamUtils";
import { AllTogetherSection } from "@/features/marketing/AllTogetherSection";
import { MomentsSection } from "@/features/marketing/MomentsSection";
import { SatisfactionCards } from "@/features/customers2/satisfaction/SatisfactionOverview";
import { DEFAULT_PERIOD, SATISFACTION_PARAM, datesInPeriod, inPeriod, summaryOf } from "@/features/customers2/satisfaction/satisfactionModel";
import { useSatisfactionQuery } from "@/features/customers2/satisfaction/satisfactionQueries";
import { LoyaltyShell } from "./LoyaltyHeader";
import { LOYALTY_PATH, legacyLoyaltyPath } from "./loyaltyRoutes";

/**
 * Fidelización › Resumen: lo que opinan (las cifras de la encuesta de los últimos 90 días) y lo que trajo cada cosa
 * que hacemos —el seguimiento, los momentos y las campañas— en el último año. Las dos mitades responden lo mismo: si
 * el cliente quiere volver.
 */
export function LoyaltySummaryPage() {
  const t = useAppT();
  return (
    <LoyaltyShell tab="summary" description={t("loyalty.summary.hint")} ownsActions>
      <SatisfactionSnapshot />
      <section aria-labelledby="loyalty-brought-title" className="flex flex-col">
        <SectionTitle id="loyalty-brought-title" title={t("loyalty.summary.brought")} hint={t("loyalty.all.hint")} />
        <AllTogetherSection />
      </section>
    </LoyaltyShell>
  );
}

/** Las cuatro cifras de la encuesta, de la sede de la cabecera, con el paso a Satisfacción. */
function SatisfactionSnapshot() {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatNumber } = useLocale();
  const query = useSatisfactionQuery();
  const branchId = useBranchId();
  const now = React.useMemo(() => new Date(), []);
  const go = (search = "") => navigate(`${LOYALTY_PATH.satisfaction}${search}`);
  return (
    <section aria-labelledby="loyalty-opinion-title" className="mb-section flex flex-col" data-testid="loyalty-opinion">
      <SectionTitle
        id="loyalty-opinion-title"
        title={t("loyalty.summary.opinion")}
        hint={t("loyalty.summary.opinionHint", { days: formatNumber(DEFAULT_PERIOD) })}
        action={
          <Button variant="outline" size="sm" onClick={() => go()}>
            {t("loyalty.summary.toSatisfaction")} <ArrowRight />
          </Button>
        }
      />
      {query.data ? (
        (() => {
          const items = query.data.items.filter((item) => item.branchId === branchId);
          const sent = query.data.sent.filter((item) => item.branchId === branchId).map((item) => item.at);
          const current = summaryOf(inPeriod(items, DEFAULT_PERIOD, now), datesInPeriod(sent, DEFAULT_PERIOD, now).length);
          const previous = summaryOf(inPeriod(items, DEFAULT_PERIOD, now, 1), datesInPeriod(sent, DEFAULT_PERIOD, now, 1).length);
          return <SatisfactionCards current={current} previous={previous} days={DEFAULT_PERIOD} onOpenAttention={() => go(`?${SATISFACTION_PARAM.view}=attention`)} />;
        })()
      ) : (
        <div className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-32 rounded-2xl" />
          ))}
        </div>
      )}
    </section>
  );
}

function SectionTitle({ id, title, hint, action }: { id: string; title: string; hint: string; action?: React.ReactNode }) {
  return (
    <div className="mb-stack flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <Heading id={id} level={3}>
          {title}
        </Heading>
        <Text size="sm" tone="muted">
          {hint}
        </Text>
      </div>
      {action}
    </div>
  );
}

/** Fidelización › Momentos: lo que dejó cada momento, con «Configurar» abriendo sus reglas. */
export function LoyaltyMomentsPage() {
  const t = useAppT();
  return (
    <LoyaltyShell tab="moments" description={t("loyalty.moments.hint")} ownsActions>
      <MomentsSection />
    </LoyaltyShell>
  );
}

/** Los enlaces de cuando Fidelización y Satisfacción eran pestañas de Clientes. */
export function LegacyLoyaltyRedirect() {
  const location = useLocation();
  return <Navigate to={legacyLoyaltyPath(location.pathname, location.search)} replace />;
}
