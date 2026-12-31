import * as React from "react";
import { Copy } from "@/icons/glyphs/Copy";
import { CreditCard } from "@/icons/glyphs/CreditCard";
import { Gift } from "@/icons/glyphs/Gift";
import { Package } from "@/icons/glyphs/Package";
import { Wallet } from "@/icons/glyphs/Wallet";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerGuestsTab } from "@/features/customers/CustomerGuests";
import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { GiftSent } from "@/features/customers/CustomerRelationship";
import { useCustomerMessages, useCustomerRelationship, type CustomerRelationship } from "@/features/customers/relationship";
import type { CustomerDetail } from "@/features/customers/types";
import { useClientFollowUpQuery, useClientTouchesQuery } from "../queries";
import { useClientSatisfaction } from "../satisfaction/useClientSatisfaction";
import { touchLogOf } from "../touches";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { LoyaltyRatings, LoyaltyTouches } from "./ProfileLoyaltyFeedback";
import { ProfileContactLog } from "./ProfileContactLog";
import { ProfileTabbedCard } from "./ProfileTabbedCard";
import { PROFILE_SECTIONS } from "./profileActionsModel";
import { InfoCard, InfoCardSkeleton } from "@/components/layout";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/**
 * «Fidelidad», con el lenguaje del resumen y de Visitas: a la izquierda lo que tiene a su favor (membresía, paquetes,
 * saldo y tarjetas), sus calificaciones (Satisfacción), los momentos y campañas que le dio Fidelización con lo que
 * hizo y todo lo que se le escribió en una sola línea; a la derecha, a quién trajo y quién viene con él.
 * Sus permisos y lo que pide sobre sus datos viven en Perfil: son de la persona, no de su fidelidad.
 */
export function ProfileLoyalty({ detail, customer, showMoney, showContact, formatMoney, now }: ProfileV2TabProps) {
  const t = useAppT();
  const relationship = useCustomerRelationship(detail.item.id);
  const followUp = useClientFollowUpQuery(detail.item.id);
  const messages = useCustomerMessages(detail.item.id);
  const data = relationship.data;
  // Cuántos hay en cada pestaña de «Lo que ha vivido con la barbería», como en las de Visitas.
  const satisfaction = useClientSatisfaction(detail.item.id);
  const touches = useClientTouchesQuery(detail.item.id);
  const counts = React.useMemo<Readonly<Record<ActivityTab, number>>>(
    () => ({
      ratings: satisfaction.items.length,
      touches: touches.data ? touchLogOf(detail.visits, touches.data.touches, now).rows.filter((row) => row.touch.kind !== "followUp").length : 0,
      messages: (messages.data?.items.length ?? 0) + (followUp.data?.contacts.length ?? 0),
    }),
    [satisfaction.items, touches.data, detail.visits, now, messages.data, followUp.data],
  );
  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-relationship">
      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-stack">
          <div id="ficha-a-su-favor" className="min-w-0 scroll-mt-24">{data ? <LoyaltyWallet customerId={detail.item.id} data={data} showMoney={showMoney} showContact={showContact} formatMoney={formatMoney} /> : <InfoCardSkeleton title={t("book.v2.loyalty.walletTitle")} description={t("book.v2.loyalty.walletHint")} />}</div>
          <LoyaltyActivity
            counts={counts}
            ratings={<LoyaltyRatings clientId={detail.item.id} embedded />}
            touches={<LoyaltyTouches clientId={detail.item.id} visits={detail.visits} now={now} embedded />}
            messages={<ProfileContactLog clientId={detail.item.id} messages={messages} followUp={followUp} waitlist={data?.waitlist ?? []} visits={detail.visits} now={now} />}
          />
        </div>
        <aside className="flex min-w-0 flex-col gap-stack">
          <div id="ficha-referidos" className="min-w-0 scroll-mt-24">{customer ? <ReferralsAndGuests customer={customer} /> : <InfoCardSkeleton title={t("book.v2.loyalty.peopleTitle")} description={t("book.v2.loyalty.peopleHint")} rows={2} />}</div>
        </aside>
      </div>
    </div>
  );
}

type ActivityTab = "ratings" | "touches" | "messages";

/**
 * Sus calificaciones, los momentos y campañas que le llegaron y lo que se le escribió, en una sola tarjeta con una
 * pestaña cada uno: son tres miradas a lo mismo —cómo le ha ido con la barbería—. «Lo que se le escribió» conserva su
 * ancla (`ficha-mensajes`, desde Métricas).
 */
function LoyaltyActivity({ ratings, touches, messages, counts }: { ratings: React.ReactNode; touches: React.ReactNode; messages: React.ReactNode; counts: Readonly<Record<ActivityTab, number>> }) {
  const t = useAppT();
  return (
    <ProfileTabbedCard
      title={t("book.v2.loyalty.activityTitle")}
      testId="profile-loyalty-activity"
      tabs={[
        { id: "ratings", label: t("book.v2.loyalty.ratingsTitle"), badge: counts.ratings, content: ratings },
        { id: "touches", label: t("book.v2.loyalty.touchesTitle"), badge: counts.touches, content: touches },
        { id: "messages", label: t("book.v2.loyalty.timelineTitle"), badge: counts.messages, section: PROFILE_SECTIONS.messages, content: messages },
      ]}
    />
  );
}

/**
 * «Lo que tiene a su favor»: la membresía como tarjeta de sellos (un sello por visita hasta la cortesía) y, debajo, en
 * filas con su línea, los paquetes (con cuánto le queda), el saldo, las tarjetas de regalo que compró y con qué paga.
 */
function LoyaltyWallet({ customerId, data, showMoney, showContact, formatMoney }: { customerId: string; data: CustomerRelationship; showMoney: boolean; showContact: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { membership } = data;
  const gifts = showMoney ? data.giftCards : [];
  const cards = showContact ? data.cards : [];
  const credit = showMoney && data.credit > 0;
  const rows = data.packages.length + gifts.length + cards.length + (credit ? 1 : 0);

  return (
    <InfoCard title={t("book.v2.loyalty.walletTitle")} description={t("book.v2.loyalty.walletHint")}>
      <div className="flex flex-col gap-5" data-testid="customer-wallet">
        {membership && (
          <div className="flex flex-col gap-3 rounded-xl border border-border/60 p-4" data-testid="customer-membership">
            <div className="flex items-start justify-between gap-3">
              {/* Cuánto le falta ya lo dice la cifra de arriba: aquí solo el premio y los sellos. */}
              <p className="min-w-0 text-sm font-semibold text-text-primary">{t("book.v2.loyalty.stampsTitle", { reward: membership.reward })}</p>
              {membership.available > 0 && <Badge variant="positive">{t("customers.rel.courtesy")}</Badge>}
            </div>
            {/* Un sello por visita: los ganados en dorado, el de la cortesía al final con su regalo. */}
            <ol className="flex flex-wrap gap-2" aria-label={t("customers.rel.membershipAria", { progress: membership.progress, every: membership.every })}>
              {Array.from({ length: membership.every }, (_, index) => {
                const done = index < membership.progress;
                const last = index === membership.every - 1;
                return (
                  <li
                    key={index}
                    aria-hidden
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                      done ? "border-primary bg-primary text-primary-foreground" : "border-dashed border-border-strong text-text-muted",
                      last && !done && "border-primary/60 text-primary"
                    )}
                  >
                    {last ? <Gift className="size-4" /> : index + 1}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
        {rows > 0 && (
          <ul className="divide-y divide-border/60 border-y border-border/60">
            {data.packages.map((item) => (
              <WalletRow key={item.id} icon={<Package />} title={item.name} detail={t("book.v2.loyalty.packageDetail", { service: item.service, date: formatDate(new Date(item.expiresAt), DAY) })}>
                <span className="text-sm font-semibold tabular-nums text-text-primary">{t("book.v2.loyalty.packageCount", { count: item.remaining, total: item.total })}</span>
                <span className="block h-1 w-20 overflow-hidden rounded-full bg-border-strong">
                  <span className="block h-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${item.total === 0 ? 0 : item.remaining / item.total})` }} />
                </span>
              </WalletRow>
            ))}
            {credit && (
              <WalletRow icon={<Wallet />} title={t("customers.rel.credit")}>
                <span className="text-sm font-semibold tabular-nums text-text-primary" data-testid="customer-credit">
                  {formatMoney(data.credit)}
                </span>
              </WalletRow>
            )}
            {gifts.map((card) => (
              <WalletRow key={card.code} icon={<Gift />} title={t("customers.rel.giftFor", { name: card.recipientName })} detail={<GiftSent customerId={customerId} code={card.code} sent={card.sent ?? null} canResend={card.balance > 0} />}>
                <span className="text-sm font-semibold tabular-nums text-text-primary">{formatMoney(card.balance)}</span>
                <span className="text-ui text-text-muted">{t("book.v2.loyalty.giftOf", { initial: formatMoney(card.initial) })}</span>
              </WalletRow>
            ))}
            {cards.map((card) => (
              <WalletRow key={card.id} icon={<CreditCard />} title={`${card.brand} ·· ${card.last4}`} detail={t("book.v2.loyalty.cardSaved")}>
                <span className="text-ui text-text-muted">{t("book.v2.loyalty.cardExpires", { date: `${String(card.expMonth).padStart(2, "0")}/${String(card.expYear).slice(-2)}` })}</span>
              </WalletRow>
            ))}
          </ul>
        )}
        {!membership && rows === 0 && <p className="text-sm text-text-muted">{t("customers.rel.walletEmpty")}</p>}
      </div>
    </InfoCard>
  );
}

/** Una fila de lo que tiene a su favor: icono, qué es y su detalle a la izquierda; cuánto, a la derecha. */
function WalletRow({ icon, title, detail, children }: { icon: React.ReactNode; title: string; detail?: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-text-secondary [&>svg]:size-4">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-text-primary">{title}</span>
        {detail && <span className="text-ui text-text-muted">{detail}</span>}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">{children}</span>
    </li>
  );
}

/** Su código para invitar (con copiar), a cuántos trajo y quién lo trajo; debajo, quién viene con él. */
function ReferralsAndGuests({ customer }: { customer: CustomerDetail }) {
  const t = useAppT();
  const perms = useCustomerPermissions();
  const referral = customer.referral;
  const copy = async () => {
    if (!referral) return;
    try {
      await navigator.clipboard.writeText(t("customers.referral.shareText", { code: referral.code }));
      toast.success(t("customers.referral.copied"));
    } catch {
      toast.error(t("customers.referral.copyFailed"));
    }
  };
  return (
    <InfoCard
      title={t("book.v2.loyalty.peopleTitle")}
      description={t("book.v2.loyalty.peopleHint")}
      actions={
        referral && (
          <Button size="sm" variant="outline" onClick={() => void copy()} data-testid="customer-referral-copy">
            <Copy /> {t("customers.referral.copy")}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-5">
        {/* Su código y quién lo trajo, en filas con su línea (a cuántos trajo ya está en las cifras de arriba). */}
        {referral && (
          <dl className="divide-y divide-border/60 border-y border-border/60">
            <PeopleRow label={t("customers.referral.code")}>
              <span className="font-mono tracking-wide" data-testid="customer-referral-code">
                {referral.code}
              </span>
            </PeopleRow>
            <PeopleRow label={t("customers.referral.referredBy")}>{referral.referredBy?.name ?? t("book.v2.loyalty.nobody")}</PeopleRow>
          </dl>
        )}
        {perms.canSeeGuests && (
          <section aria-label={t("book.loyalty.guests")} className="flex flex-col gap-3">
            <h4 className="font-body text-sm font-semibold text-text-primary">{t("book.loyalty.guests")}</h4>
            <CustomerGuestsTab customer={customer} />
          </section>
        )}
      </div>
    </InfoCard>
  );
}

/** Una fila de dato de sus referidos: la etiqueta a la izquierda, el dato a la derecha. */
function PeopleRow({ label, detail, children }: { label: string; detail?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-sm text-text-muted">{label}</dt>
      <dd className="min-w-0 text-right">
        <span className="block text-sm font-medium text-text-primary">{children}</span>
        {detail && <span className="block text-ui text-text-muted">{detail}</span>}
      </dd>
    </div>
  );
}
