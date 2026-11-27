import * as React from "react";
import { CirclePause, Copy, CreditCard, Gift, Hourglass, MessageCircle, Package, Phone, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { describeError } from "@/lib/api";
import { MetricCard, MetricRing, SparklineChart, useChartPalette } from "@/components/charts";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MESSAGE_KIND_KEYS } from "@/features/calendar/messages";
import { CustomerGuestsTab } from "@/features/customers/CustomerHistoryTabs";
import { CustomerPrivacy } from "@/features/customers/CustomerPrivacy";
import { GiftSent, ReviewList } from "@/features/customers/CustomerRelationship";
import { branchName } from "@/features/customers/customersUtils";
import { useCustomerRelationship, type CustomerRelationship } from "@/features/customers/relationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { OUTCOME_KEYS, PAUSE_DAYS, pauseUntil } from "../followUpModel";
import type { ClientFollowUp } from "../followUpTypes";
import { useClientFollowUpQuery, usePauseFollowUp } from "../queries";
import { ProfileConsents } from "./ProfileConsents";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const DAY_TIME: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };
const UNTIL: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };
/** Cuántos meses dibuja la línea de contacto. */
const CONTACT_MONTHS = 6;

const Pending = ({ className = "h-40" }: { className?: string }) => <Skeleton className={cn("w-full rounded-2xl", className)} />;

/**
 * «Fidelidad y contacto», con el lenguaje del resumen y de Visitas: arriba cuatro cifras con su gráfica (membresía, lo
 * que tiene a su favor, a cuántos trajo y cuánto se le escribe); debajo, a la izquierda lo suyo (membresía, paquetes,
 * saldo y tarjetas; referidos con quién viene con él; y todo lo que se le escribió en una sola línea) y a la derecha lo
 * que acepta y lo que pide sobre sus datos.
 */
export function ProfileLoyalty({ detail, customer, showMoney, showContact, formatMoney }: ProfileV2TabProps) {
  const relationship = useCustomerRelationship(detail.item.id);
  const followUp = useClientFollowUpQuery(detail.item.id);
  const data = relationship.data;
  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-relationship">
      {data && customer ? <LoyaltyKpis data={data} customer={customer} followUp={followUp.data} showMoney={showMoney} formatMoney={formatMoney} /> : <Pending className="h-32" />}
      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-stack">
          {data ? <LoyaltyWallet customerId={detail.item.id} data={data} showMoney={showMoney} showContact={showContact} formatMoney={formatMoney} /> : <Pending />}
          {customer ? <ReferralsAndGuests customer={customer} /> : <Pending />}
          {data ? <ContactTimeline clientId={detail.item.id} data={data} followUp={followUp.data} pending={followUp.isPending} /> : <Pending />}
        </div>
        <aside className="flex min-w-0 flex-col gap-stack">
          {customer ? <ProfileConsents customer={customer} stacked /> : <Pending />}
          {customer ? <CustomerPrivacy customer={customer} withHealth={false} /> : <Pending />}
        </aside>
      </div>
    </div>
  );
}

/** Las cuatro cifras de fidelidad por sí solas, con sus datos: las usa «Resumen 2». */
export function ProfileLoyaltyKpis({ detail, customer, showMoney, formatMoney }: ProfileV2TabProps) {
  const relationship = useCustomerRelationship(detail.item.id);
  const followUp = useClientFollowUpQuery(detail.item.id);
  const data = relationship.data;
  return data && customer ? <LoyaltyKpis data={data} customer={customer} followUp={followUp.data} showMoney={showMoney} formatMoney={formatMoney} /> : <Pending className="h-32" />;
}

/** Las cuatro cifras de arriba, cada una con su gráfica. */
function LoyaltyKpis({ data, customer, followUp, showMoney, formatMoney }: { data: CustomerRelationship; customer: CustomerDetail; followUp: ClientFollowUp | undefined; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const palette = useChartPalette();
  const { membership, packages } = data;
  const sessions = packages.reduce((sum, item) => sum + item.remaining, 0);
  const referral = customer.referral;
  const contacts = followUp?.contacts ?? [];
  const written = data.messages.length + contacts.length;
  // Cuánto se le escribió mes a mes (avisos de citas y seguimiento), los últimos meses.
  const monthly = React.useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: CONTACT_MONTHS }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (CONTACT_MONTHS - 1 - index), 1);
      return { key: `${date.getFullYear()}-${date.getMonth()}`, label: date.toISOString().slice(0, 7), value: 0 };
    });
    const byKey = new Map(months.map((month) => [month.key, month]));
    for (const at of [...data.messages.map((message) => message.at), ...contacts.map((contact) => contact.at)]) {
      const date = new Date(at);
      const month = byKey.get(`${date.getFullYear()}-${date.getMonth()}`);
      if (month) month.value += 1;
    }
    return months.map(({ label, value }) => ({ label, value }));
  }, [data.messages, contacts]);
  const promo = data.consent.marketing;
  const share = membership ? Math.round((Math.min(membership.progress, membership.every) / membership.every) * 100) : 0;

  return (
    <section aria-label={t("book.v2.loyalty.numbers")} className="grid gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="loyalty-kpis">
      <MetricCard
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
        chart={membership ? <MetricRing value={share} color={palette.brand} label={`${formatNumber(share)}%`} ariaLabel={t("customers.rel.membershipAria", { progress: membership.progress, every: membership.every })} /> : undefined}
      />
      <MetricCard
        label={t("book.v2.loyalty.inFavor")}
        value={showMoney ? formatMoney(data.credit) : formatNumber(sessions)}
        caption={showMoney ? t("book.v2.loyalty.sessionsLeft", { count: sessions }) : t("book.v2.loyalty.sessionsOnly")}
        icon="ticket"
      />
      <MetricCard
        label={t("customers.referral.brought")}
        value={formatNumber(referral?.referred ?? 0)}
        caption={showMoney && referral && referral.earned > 0 ? t("customers.referral.earned", { amount: formatMoney(referral.earned) }) : t("book.v2.loyalty.broughtHint")}
        icon="userAdd"
      />
      <MetricCard
        label={t("book.v2.loyalty.written")}
        value={formatNumber(written)}
        caption={data.consent.smsStop ? t("book.v2.loyalty.smsStop") : promo?.accepted ? t("book.v2.loyalty.promoYes") : t("book.v2.loyalty.promoNo")}
        tone={data.consent.smsStop ? "negative" : "brand"}
        icon="chat"
        chartPlacement="bottom"
        chart={written > 0 ? <SparklineChart data={monthly} height={40} ariaLabel={t("book.v2.loyalty.writtenTrend")} /> : undefined}
      />
    </section>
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
                <span className="text-xs text-text-muted">{t("book.v2.loyalty.giftOf", { initial: formatMoney(card.initial) })}</span>
              </WalletRow>
            ))}
            {cards.map((card) => (
              <WalletRow key={card.id} icon={<CreditCard />} title={`${card.brand} ·· ${card.last4}`} detail={t("book.v2.loyalty.cardSaved")}>
                <span className="text-xs text-text-muted">{t("book.v2.loyalty.cardExpires", { date: `${String(card.expMonth).padStart(2, "0")}/${String(card.expYear).slice(-2)}` })}</span>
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
        {detail && <span className="text-xs text-text-muted">{detail}</span>}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">{children}</span>
    </li>
  );
}

/** Su código para invitar (con copiar), a cuántos trajo y quién lo trajo; debajo, quién viene con él. */
function ReferralsAndGuests({ customer }: { customer: CustomerDetail }) {
  const t = useAppT();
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
        <section aria-label={t("book.loyalty.guests")} className="flex flex-col gap-3">
          <h4 className="font-body text-sm font-semibold text-text-primary">{t("book.loyalty.guests")}</h4>
          <CustomerGuestsTab customer={customer} />
        </section>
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
        {detail && <span className="block text-xs text-text-muted">{detail}</span>}
      </dd>
    </div>
  );
}

type TimelineItem = { id: string; at: string; kind: "message" | "call" | "followUp"; title: string; detail: string; failed: boolean };

/**
 * «Lo que se le escribió», en una sola línea del más nuevo al más viejo: los avisos de sus citas y el seguimiento
 * (mensajes y llamadas, con quién lo hizo). Arriba, si hay una llamada pendiente o está pausado, y «Pausar un mes».
 * Al final, sus reseñas y los huecos que está esperando.
 */
function ContactTimeline({ clientId, data, followUp, pending }: { clientId: string; data: CustomerRelationship; followUp: ClientFollowUp | undefined; pending: boolean }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const pause = usePauseFollowUp();
  const open = followUp?.case ?? null;
  const pausedUntil = open?.pausedUntil ?? null;
  const items: TimelineItem[] = [
    ...data.messages.map((message) => ({
      id: message.id,
      at: message.at,
      kind: "message" as const,
      title: t(MESSAGE_KIND_KEYS[message.kind]),
      detail: [message.channel === "sms" ? "SMS" : "WhatsApp", t(message.status === "failed" ? "calendar.messages.status.failed" : message.simulated ? "calendar.messages.status.simulated" : "calendar.messages.status.sent"), message.by].filter(Boolean).join(" · "),
      failed: message.status === "failed",
    })),
    ...(followUp?.contacts ?? []).map((contact) => ({
      id: contact.id,
      at: contact.at,
      kind: contact.channel === "call" ? ("call" as const) : ("followUp" as const),
      title: `${t("book.v2.loyalty.followUp")} · ${t(OUTCOME_KEYS[contact.outcome])}`,
      detail: [contact.by, contact.body].filter(Boolean).join(" · "),
      failed: false,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const setPause = (until: string | null) =>
    pause.mutate(
      { clientId, pausedUntil: until },
      {
        onSuccess: () => toast.success(until ? t("book.fu.pause.done") : t("book.fu.pause.resumed")),
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );

  return (
    <InfoCard
      title={t("book.v2.loyalty.timelineTitle")}
      description={t("book.v2.loyalty.timelineHint")}
      actions={
        pausedUntil ? (
          <Button size="sm" variant="outline" disabled={pause.isPending} onClick={() => setPause(null)}>
            {t("book.fu.pause.resume")}
          </Button>
        ) : (
          <Button size="sm" variant="ghost" disabled={pause.isPending} onClick={() => setPause(pauseUntil(PAUSE_DAYS.month))}>
            <CirclePause /> {t("book.fu.pause.month")}
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-4" data-testid="book-follow-up">
        {open?.status === "calling" && <p className="text-sm font-medium text-status-warning">{t("book.profile.calling")}</p>}
        {pausedUntil && <p className="text-sm text-text-secondary">{t("book.profile.pausedUntil", { date: formatDate(new Date(pausedUntil), UNTIL) })}</p>}
        {pending ? (
          <Pending className="h-24" />
        ) : items.length === 0 ? (
          <p className="text-sm text-text-muted">{t("book.v2.loyalty.timelineEmpty")}</p>
        ) : (
          <ListItemGroup className="max-h-[28rem] overflow-y-auto overscroll-contain" data-testid="customer-messages">
            {items.map((item) => (
              <ListItem
                key={item.id}
                leading={
                  <span aria-hidden className={cn("flex size-8 items-center justify-center rounded-full [&>svg]:size-4", item.failed ? "bg-status-negative/10 text-status-negative" : item.kind === "message" ? "bg-surface-subtle text-text-secondary" : "bg-primary/15 text-primary")}>
                    {item.kind === "call" ? <Phone /> : <MessageCircle />}
                  </span>
                }
                title={item.title}
                description={item.detail}
                meta={<span className={item.failed ? "text-status-negative" : undefined}>{formatDate(new Date(item.at), DAY_TIME)}</span>}
              />
            ))}
          </ListItemGroup>
        )}
        {data.reviews.length > 0 && (
          <div className="border-t border-border/60 pt-4">
            <ReviewList reviews={data.reviews} />
          </div>
        )}
        {data.waitlist.length > 0 && (
          <section aria-label={t("customers.rel.waitlist")} className="flex flex-col gap-2 border-t border-border/60 pt-4" data-testid="customer-waitlist">
            <h4 className="font-body text-sm font-semibold text-text-primary">{t("customers.rel.waitlist")}</h4>
            <ListItemGroup>
              {data.waitlist.map((entry) => (
                <ListItem
                  key={entry.id}
                  size="sm"
                  leading={<Hourglass className="size-4 text-text-muted" aria-hidden />}
                  title={`${entry.service} · ${entry.barber ?? t("customers.noPreference")}`}
                  description={`${branchName(entry.branchId)} · ${entry.slots.map((slot) => `${formatDate(new Date(`${slot.date}T12:00:00`), DAY)} ${slot.time}`).join(", ")}`}
                />
              ))}
            </ListItemGroup>
          </section>
        )}
      </div>
    </InfoCard>
  );
}
