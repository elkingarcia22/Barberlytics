import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { AppMessageKey } from "@/app/i18n/types";
import { useAppT } from "@/app/i18n";
import { SkeletonCards } from "@/components/feedback";
import { InfoCard } from "@/components/layout";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility";
import { SignupPanel, useAuth } from "@/features/auth";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { BellRing } from "@/icons/glyphs/BellRing";
import { Check } from "@/icons/glyphs/Check";
import { Coins } from "@/icons/glyphs/Coins";
import { HeartPulse } from "@/icons/glyphs/HeartPulse";
import { ListOrdered } from "@/icons/glyphs/ListOrdered";
import { Repeat } from "@/icons/glyphs/Repeat";
import { Tag } from "@/icons/glyphs/Tag";
import { TrendingUp } from "@/icons/glyphs/TrendingUp";
import { UserRound } from "@/icons/glyphs/UserRound";
import { QueryBoundary, toastError } from "@/lib/query";
import { usePlans, useStartPlanPayment } from "./plansApi";
import { PlanFrame } from "./PlanFrame";
import { PlanSummary } from "./PlanSummary";
import { usePlanFormat } from "./planFormat";
import { planTotal, type Plan, type Plans } from "./plansTypes";

const BENEFITS: readonly { id: string; icon: React.ReactNode }[] = [
  { id: "profiles", icon: <UserRound /> },
  { id: "frequency", icon: <Repeat /> },
  { id: "cost", icon: <Coins /> },
  { id: "health", icon: <HeartPulse /> },
  { id: "dynamic", icon: <TrendingUp /> },
  { id: "pricing", icon: <Tag /> },
  { id: "order", icon: <ListOrdered /> },
  { id: "proactive", icon: <BellRing /> },
];
const BASICS = ["people", "booking", "branches", "pos", "panel"] as const;

/**
 * Los planes de Barberlytics, para quien todavía no tiene cuenta: anual o mensual, qué trae y probar gratis o comprar.
 * Al elegir se pide lo mismo que en «Crear cuenta»; con la compra se sigue a la pasarela.
 */
export function PlansPage() {
  const query = usePlans();
  const [params] = useSearchParams();
  const chosen = params.get("plan");
  return (
    <PlanFrame narrow={chosen !== null}>
      <QueryBoundary query={query} loading={<SkeletonCards count={2} />}>
        {(data) => {
          const plan = data.items.find((item) => item.id === chosen);
          return plan ? <Registration plan={plan} plans={data} isTrial={params.get("prueba") === "1"} /> : <PlanList plans={data} />;
        }}
      </QueryBoundary>
    </PlanFrame>
  );
}

function PlanList({ plans }: { plans: Plans }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { status } = useAuth();
  const { money } = usePlanFormat();
  const [params, setParams] = useSearchParams();
  const cycle: Plan["cycle"] = params.get("ciclo") === "mensual" ? "monthly" : "annual";
  const plan = plans.items.find((item) => item.cycle === cycle) ?? plans.items[0];
  const start = useStartPlanPayment();
  const isMember = status === "authenticated";
  const buy = async () => {
    if (!isMember) return setParams({ plan: plan.id });
    try {
      const payment = await start.mutateAsync({ kind: "change", planId: plan.id });
      navigate(`/planes/pago/${payment.id}`);
    } catch (error) {
      toastError(error);
    }
  };
  const perMonth = planTotal(plan, 1, plans.extraBranchPrice).total / plan.months;
  return (
    <div className="space-y-8" data-testid="plans">
      <header className="flex flex-col items-center gap-4 text-center">
        <Heading level={1}>{t("plan.title")}</Heading>
        <Text tone="secondary">{t("plan.lead")}</Text>
        <SegmentedControl
          fullWidth={false}
          ariaLabel={t("plan.cycle")}
          value={cycle}
          onChange={(value) => setParams(value === "monthly" ? { ciclo: "mensual" } : {}, { replace: true })}
          options={[
            { value: "annual", label: t("cfg.billing.annual") },
            { value: "monthly", label: t("cfg.billing.monthly") },
          ]}
        />
        <div>
          <p className="text-4xl font-semibold tabular-nums text-text-primary" data-testid="plan-price">
            {t("plan.perMonth", { amount: money(perMonth) })}
          </p>
          <Text variant="muted">
            {plan.cycle === "annual" ? t("plan.billedAnnual", { total: money(perMonth * plan.months) }) : t("plan.billedMonthly")} {t("plan.extraBranch", { amount: money(plans.extraBranchPrice) })}
          </Text>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {!isMember && (
            <Button size="lg" onClick={() => setParams({ plan: plan.id, prueba: "1" })} data-testid="plan-try">
              {t("plan.try", { days: plans.trialDays })}
            </Button>
          )}
          <Button size="lg" variant={isMember ? "default" : "outline"} onClick={() => void buy()} disabled={start.isPending} data-testid="plan-buy">
            {t(isMember ? "plan.choose" : "plan.buy")}
          </Button>
        </div>
        {!isMember && (
          <Button variant="link" size="sm" onClick={() => navigate("/login")}>
            {t("plan.haveAccount")}
          </Button>
        )}
      </header>
      <InfoCard title={t("plan.different")}>
        <ul className="grid gap-5 sm:grid-cols-2">
          {BENEFITS.map(({ id, icon }) => (
            <li key={id} className="flex items-start gap-3">
              <IconTile tone="primary" icon={icon} />
              <div className="min-w-0">
                <Text weight="medium">{t(`plan.benefit.${id}` as AppMessageKey)}</Text>
                <Text variant="muted">{t(`plan.benefit.${id}Hint` as AppMessageKey)}</Text>
              </div>
            </li>
          ))}
        </ul>
      </InfoCard>
      <InfoCard title={t("plan.basics")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {BASICS.map((id) => (
            <li key={id} className="flex items-center gap-2 text-sm text-text-primary">
              <Check className="size-4 shrink-0 text-status-positive" aria-hidden />
              {t(`plan.basic.${id}`)}
            </li>
          ))}
        </ul>
      </InfoCard>
    </div>
  );
}

function Registration({ plan, plans, isTrial }: { plan: Plan; plans: Plans; isTrial: boolean }) {
  const t = useAppT();
  const navigate = useNavigate();
  const [, setParams] = useSearchParams();
  const start = useStartPlanPayment();
  const onDone = async () => {
    if (isTrial) return navigate("/", { replace: true });
    try {
      const payment = await start.mutateAsync({ kind: "purchase", planId: plan.id });
      navigate(`/planes/pago/${payment.id}`, { replace: true });
    } catch (error) {
      // La cuenta ya existe: la app abre con el aviso de que falta pagar el plan.
      toastError(error);
      navigate("/", { replace: true });
    }
  };
  return (
    <div className="space-y-4">
      <InfoCard
        title={t(isTrial ? "plan.trialTitle" : "plan.purchaseTitle")}
        description={isTrial ? t("plan.trialHint", { days: plans.trialDays }) : undefined}
        actions={
          <Button variant="ghost" size="sm" onClick={() => setParams({})}>
            <ArrowLeft /> {t("plan.other")}
          </Button>
        }
      >
        <PlanSummary plan={plan} branches={1} extraBranchPrice={plans.extraBranchPrice} />
      </InfoCard>
      <section aria-labelledby="login-heading" className="rounded-3xl border border-border/60 bg-card p-6 sm:p-8">
        <SignupPanel onBack={() => navigate("/login")} plan={{ id: plan.id, trial: isTrial }} onDone={() => void onDone()} />
      </section>
    </div>
  );
}
