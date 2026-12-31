import * as React from "react";
import { useNavigate } from "react-router";
import { useAppT } from "@/app/i18n";
import { FormDrawer } from "@/components/blocks";
import { RadioCardGroup } from "@/components/selection";
import { InfoCard } from "@/components/layout";
import { Text } from "@/components/typography";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAccess } from "@/features/access";
import { usePlanFormat } from "@/features/plans/planFormat";
import { useStartPlanPayment } from "@/features/plans/plansApi";
import { TriangleAlert } from "@/icons/glyphs/TriangleAlert";
import { useLocale } from "@/i18n";
import { QueryBoundary, toastError } from "@/lib/query";
import { useSmsBalance, type SmsBalance } from "./messagingApi";

/** Desde cuánto usado se avisa que se acaban. */
const LOW_SHARE = 0.8;

/** Cuántos SMS quedan este mes y, para el dueño, comprar más. Las confirmaciones y los correos no descuentan. */
export function SmsBalanceCard() {
  const t = useAppT();
  const query = useSmsBalance();
  return (
    <InfoCard title={t("messaging.sms.title")} description={t("messaging.sms.hint")}>
      <QueryBoundary query={query} skeleton="list">
        {(balance) => <Balance balance={balance} />}
      </QueryBoundary>
    </InfoCard>
  );
}

function Balance({ balance }: { balance: SmsBalance }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const { day } = usePlanFormat();
  const canBuy = useAccess().role === "owner";
  const [isBuying, setIsBuying] = React.useState(false);
  const total = balance.included + balance.purchased;
  const share = total === 0 ? 1 : Math.min(1, balance.used / total);
  const isOut = !balance.unlimited && balance.available === 0;
  const isLow = !balance.unlimited && !isOut && share >= LOW_SHARE;
  return (
    <div className="space-y-4" data-testid="sms-balance">
      {(isOut || isLow) && (
        <Alert variant={isOut ? "destructive" : "warning"} data-testid={isOut ? "sms-out" : "sms-low"}>
          <TriangleAlert />
          <AlertTitle>{t(isOut ? "messaging.sms.out" : "messaging.sms.low")}</AlertTitle>
          <AlertDescription>{t(canBuy ? (isOut ? "messaging.sms.outHint" : "messaging.sms.lowHint") : "messaging.sms.askOwner")}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-sm text-text-primary">
            <span className="text-xl font-semibold tabular-nums">{balance.unlimited ? t("messaging.sms.unlimited") : formatNumber(balance.available)}</span> {!balance.unlimited && t("messaging.sms.left", { total: formatNumber(total) })}
          </p>
          {!balance.unlimited && <Progress value={share * 100} color={isOut ? "destructive" : isLow ? "warning" : "primary"} aria-label={t("messaging.sms.used", { used: formatNumber(balance.used), total: formatNumber(total) })} />}
          <Text variant="caption">
            {t("messaging.sms.renews", { date: day(balance.renewsAt) })} · {t("messaging.sms.emails", { count: balance.emailsSent })}
          </Text>
        </div>
        {canBuy && !balance.unlimited && (
          <Button type="button" variant={isOut ? "default" : "outline"} className="max-lg:h-11 max-lg:w-full" onClick={() => setIsBuying(true)} data-testid="sms-buy">
            {t("messaging.sms.buy")}
          </Button>
        )}
      </div>
      <BuyDrawer open={isBuying} onClose={() => setIsBuying(false)} packages={balance.packages} />
    </div>
  );
}

function BuyDrawer({ open, onClose, packages }: { open: boolean; onClose: () => void; packages: SmsBalance["packages"] }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatNumber } = useLocale();
  const { money } = usePlanFormat();
  const start = useStartPlanPayment();
  const [packageId, setPackageId] = React.useState(packages[0]?.id ?? "");
  const pay = () => start.mutate({ kind: "sms", packageId }, { onSuccess: (payment) => navigate(`/planes/pago/${payment.id}`), onError: (error) => toastError(error) });
  return (
    <FormDrawer open={open} onClose={onClose} title={t("messaging.sms.buy")} description={t("messaging.sms.buyHint")} submitLabel={t("messaging.sms.pay")} disabled={packageId === ""} pending={start.isPending} onSubmit={pay} submitTestId="sms-pay">
      <RadioCardGroup
        columns={1}
        label={t("messaging.sms.packages")}
        value={packageId}
        onChange={setPackageId}
        options={packages.map((item) => ({ value: item.id, label: t("messaging.sms.package", { count: formatNumber(item.messages), price: money(item.price) }), description: t("messaging.sms.each", { price: money(item.price / item.messages) }) }))}
      />
    </FormDrawer>
  );
}
