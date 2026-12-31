import { useNavigate, useParams } from "react-router";
import { useAppT } from "@/app/i18n";
import { EmptyState, SkeletonCards, Spinner } from "@/components/feedback";
import { InfoCard } from "@/components/layout";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/utility";
import { CircleCheck } from "@/icons/glyphs/CircleCheck";
import { CircleX } from "@/icons/glyphs/CircleX";
import { CreditCard } from "@/icons/glyphs/CreditCard";
import { describeError } from "@/lib/api";
import { toastError } from "@/lib/query";
import { usePlanPayment, usePlans, useResolvePlanPayment, useStartPlanPayment } from "./plansApi";
import { PlanFrame } from "./PlanFrame";
import { PlanSummary } from "./PlanSummary";
import { usePlanFormat } from "./planFormat";
import type { PlanPayment } from "./plansTypes";

const BILLING_PATH = "/configuracion/facturacion";
const MESSAGES_PATH = "/configuracion/mensajes";
/** A dónde se vuelve: a donde se empezó. */
const RETURN_PATH: Readonly<Record<PlanPayment["kind"], string>> = { purchase: "/", change: BILLING_PATH, card: BILLING_PATH, sms: MESSAGES_PATH };

/**
 * El pago del plan: la parada en la pasarela y su resultado. La pasarela es de demostración: en vez de pedir la tarjeta
 * deja elegir qué respondería. Al conectar la real, aquí se vuelve con el resultado ya puesto.
 */
export function PlanPaymentPage() {
  const t = useAppT();
  const { id = "" } = useParams();
  const query = usePlanPayment(id);
  return (
    <PlanFrame narrow>
      {query.isError ? (
        <EmptyState icon="error" title={t("plan.payment.missing")} description={describeError(query.error).description} />
      ) : !query.data ? (
        <SkeletonCards count={1} />
      ) : query.data.status === "pending" ? (
        <Gateway payment={query.data} />
      ) : (
        <Result payment={query.data} />
      )}
    </PlanFrame>
  );
}

function Gateway({ payment }: { payment: PlanPayment }) {
  const t = useAppT();
  const { money } = usePlanFormat();
  const plans = usePlans();
  const resolve = useResolvePlanPayment(payment.id);
  const answer = (approved: boolean) => resolve.mutate(approved, { onError: (error) => toastError(error) });
  const isCard = payment.kind === "card";
  return (
    <section className="space-y-5 rounded-2xl border border-border/60 bg-surface p-6 shadow-card sm:p-8" data-testid="plan-gateway">
      <IconTile icon={<CreditCard />} tone="primary" />
      <div className="space-y-1">
        <Heading level={3} as="h1">
          {payment.sms ? t("plan.payment.smsTitle", { count: payment.sms.messages }) : t(isCard ? "plan.payment.cardTitle" : "plan.payment.title")}
        </Heading>
        <Text tone="muted">{t("plan.payment.demo")}</Text>
      </div>
      {payment.plan && plans.data && <PlanSummary plan={payment.plan} branches={payment.branches} extraBranchPrice={plans.data.extraBranchPrice} />}
      <div className="flex flex-col gap-2">
        <Button size="lg" className="w-full" disabled={resolve.isPending} onClick={() => answer(true)} data-testid="plan-approve">
          {resolve.isPending && <Spinner size="sm" tone="inverse" />}
          {isCard ? t("plan.payment.approveCard") : t("plan.payment.approve", { total: money(payment.amount) })}
        </Button>
        <Button size="lg" variant="outline" className="w-full" disabled={resolve.isPending} onClick={() => answer(false)} data-testid="plan-decline">
          {t("plan.payment.decline")}
        </Button>
      </div>
    </section>
  );
}

function Result({ payment }: { payment: PlanPayment }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { money, day } = usePlanFormat();
  const start = useStartPlanPayment();
  const isApproved = payment.status === "approved";
  const isCard = payment.kind === "card";
  const retry = async () => {
    try {
      const next = await start.mutateAsync({ kind: payment.kind, planId: payment.plan?.id, packageId: payment.sms?.packageId });
      navigate(`/planes/pago/${next.id}`, { replace: true });
    } catch (error) {
      toastError(error);
    }
  };
  const facts = [
    ...(payment.plan ? [{ label: t("plan.result.plan"), value: `${payment.plan.name} · ${t(payment.plan.cycle === "annual" ? "cfg.billing.annual" : "cfg.billing.monthly")}` }] : []),
    ...(payment.sms ? [{ label: t("plan.result.sms"), value: String(payment.sms.messages) }] : []),
    { label: t("cfg.billing.date"), value: day(payment.createdAt) },
    ...(payment.card ? [{ label: t("plan.result.card"), value: t("plan.card.ending", { brand: payment.card.brand, last4: payment.card.last4 }) }] : []),
    ...(isCard ? [] : [{ label: t("cfg.billing.total"), value: money(payment.amount) }]),
  ];
  return (
    <div className="space-y-4" data-testid={isApproved ? "plan-approved" : "plan-declined"}>
      <section className="flex flex-col items-center gap-3 rounded-2xl border border-border/60 bg-surface p-6 text-center shadow-card sm:p-8">
        {isApproved ? <CircleCheck className="size-10 text-status-positive" aria-hidden /> : <CircleX className="size-10 text-status-negative" aria-hidden />}
        <Heading level={3} as="h1">
          {t(isApproved ? (isCard ? "plan.result.cardSaved" : payment.sms ? "plan.result.smsAdded" : "plan.result.approved") : isCard ? "plan.result.cardFailed" : "plan.result.declined")}
        </Heading>
        <Text tone="muted">{t(isApproved ? (isCard ? "plan.result.cardSavedHint" : payment.sms ? "plan.result.smsAddedHint" : "plan.result.approvedHint") : "plan.result.declinedHint")}</Text>
        <div className="mt-2 flex w-full flex-col gap-2">
          {!isApproved && (
            <Button size="lg" onClick={() => void retry()} disabled={start.isPending} data-testid="plan-retry">
              {t("plan.result.retry")}
            </Button>
          )}
          <Button size="lg" variant={isApproved ? "default" : "outline"} onClick={() => navigate(RETURN_PATH[payment.kind], { replace: true })} data-testid="plan-continue">
            {t(payment.kind === "purchase" ? "plan.result.enter" : payment.sms ? "plan.result.backMessages" : "plan.result.back")}
          </Button>
        </div>
      </section>
      <InfoCard title={t("plan.result.details")}>
        <dl className="space-y-2">
          {facts.map((fact) => (
            <div key={fact.label} className="flex items-baseline justify-between gap-4 text-sm">
              <dt className="text-text-secondary">{fact.label}</dt>
              <dd className="text-right tabular-nums text-text-primary">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </InfoCard>
    </div>
  );
}
