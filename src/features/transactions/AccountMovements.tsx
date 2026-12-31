import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { transferBrand } from "@/features/payments/transferApps";
import { METHOD_KEYS, ONLINE_METHOD_KEYS, type Account, type AccountPayment, type AccountStep } from "./types";

const WHEN: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

const PAYMENT_STATUS: Readonly<Record<AccountPayment["status"], { key: AppMessageKey; badge: "positive" | "negative" | "neutral" }>> = {
  approved: { key: "transactions.payment.approved", badge: "positive" },
  declined: { key: "transactions.payment.declined", badge: "negative" },
  voided: { key: "transactions.payment.voided", badge: "neutral" },
};

/** Con lo que el cliente tenía a su favor. */
const OWN_KEYS: Readonly<Record<string, AppMessageKey>> = {
  gift: "transactions.payment.gift",
  credit: "transactions.payment.credit",
  package: "transactions.payment.package",
  courtesy: "transactions.payment.courtesy",
};

/** Cada pago de la cuenta: con qué, cuánto, si pasó, cuándo, quién lo registró y su referencia. */
export function AccountPayments({ payments, formatMoney }: { payments: readonly AccountPayment[]; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const nameOf = ({ kind, method }: AccountPayment): string => {
    if (kind === "online") return t("transactions.detail.prepaid", { method: ONLINE_METHOD_KEYS[method] ? t(ONLINE_METHOD_KEYS[method]) : method });
    const key = kind === "own" ? OWN_KEYS[method] : (METHOD_KEYS as Readonly<Record<string, AppMessageKey>>)[method];
    return key ? t(key) : method;
  };
  const viaOf = ({ via }: AccountPayment): string | null => (via ? (transferBrand(via) ?? t("calendar.checkout.transferBank")) : null);

  return (
    <section aria-label={t("transactions.payment.list")} className="space-y-2 border-t border-border/60 pt-4" data-testid="account-payments">
      <Text variant="label">{t("transactions.payment.list")}</Text>
      <ul className="space-y-3">
        {payments.map((payment) => (
          <li key={payment.id} className="flex items-start justify-between gap-3 text-sm">
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2 text-text-primary">
                {nameOf(payment)}
                <Badge variant={PAYMENT_STATUS[payment.status].badge}>{t(PAYMENT_STATUS[payment.status].key)}</Badge>
              </span>
              <span className="block text-ui text-text-muted">{[viaOf(payment), payment.note, payment.by, formatDate(new Date(payment.at), WHEN)].filter(Boolean).join(" · ")}</span>
              {payment.reference && <span className="block break-all text-ui tabular-nums text-text-muted">{t("transactions.payment.reference", { reference: payment.reference })}</span>}
            </span>
            {/* Lo que no entró va tachado: así no se suma a ojo. */}
            <span className={payment.status === "approved" ? "tabular-nums text-text-primary" : "tabular-nums text-text-muted line-through"}>{formatMoney(payment.amount)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const STEP: Readonly<Record<AccountStep["kind"], { key: AppMessageKey; tone: "default" | "primary" | "positive" | "negative" | "warning" }>> = {
  booked: { key: "transactions.step.booked", tone: "primary" },
  moved: { key: "transactions.step.moved", tone: "default" },
  arrived: { key: "transactions.step.arrived", tone: "positive" },
  seated: { key: "transactions.step.seated", tone: "positive" },
  closed: { key: "transactions.step.closed", tone: "positive" },
  cancelled: { key: "transactions.step.cancelled", tone: "negative" },
  noShow: { key: "transactions.step.noShow", tone: "negative" },
  missed: { key: "transactions.step.missed", tone: "negative" },
};

/** El recorrido de la cita: cuándo se agendó, si se movió, cuándo llegó, pasó a la silla y cerró, y quién lo registró. */
export function AccountJourney({ account }: { account: Account }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const when = (at: string): string => formatDate(new Date(at), WHEN);
  const change = ({ from, to }: AccountStep): string | null => (from && to ? t("transactions.step.change", { from: when(from), to: when(to) }) : null);
  const isWalkIn = !account.steps?.some((step) => step.kind === "booked");

  return (
    <section aria-label={t("transactions.step.list")} className="space-y-3 border-t border-border/60 pt-4" data-testid="account-journey">
      <Text variant="label">{t("transactions.step.list")}</Text>
      <Timeline aria-label={t("transactions.step.list")}>
        {(account.steps ?? []).map((step, index) => (
          <TimelineItem
            key={`${step.kind}-${index}`}
            tone={STEP[step.kind].tone}
            title={t(step.kind === "arrived" && isWalkIn ? "transactions.step.walkIn" : STEP[step.kind].key)}
            time={step.at ? when(step.at) : undefined}
            description={[change(step), step.by].filter(Boolean).join(" · ") || undefined}
          />
        ))}
      </Timeline>
    </section>
  );
}
