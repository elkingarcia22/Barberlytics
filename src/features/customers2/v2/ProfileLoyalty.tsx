import * as React from "react";
import { CirclePause, Copy, CreditCard, Gift, Hourglass, Lightbulb, MessageCircle, Package, Phone, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { describeError } from "@/lib/api";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { InfoCardSkeleton } from "../loadingSilhouettes";
import { MESSAGE_KIND_KEYS } from "@/features/calendar/messages";
import { CustomerGuestsTab } from "@/features/customers/CustomerHistoryTabs";
import { GiftSent } from "@/features/customers/CustomerRelationship";
import { branchName } from "@/features/customers/customersUtils";
import { useCustomerRelationship, type CustomerRelationship } from "@/features/customers/relationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { FOLLOW_UP_ACTION_KEYS, OUTCOME_KEYS, PAUSE_DAYS, pauseUntil } from "../followUpModel";
import type { ClientFollowUp } from "../followUpTypes";
import type { BookVisit } from "../types";
import { followUpCasesOf, type CaseVisit } from "@/features/customers/engine";
import { useClientFollowUpQuery, useClientTouchesQuery, usePauseFollowUp } from "../queries";
import { useClientSatisfaction } from "../satisfaction/useClientSatisfaction";
import { touchLogOf } from "../touches";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { EmptyLine, FieldAction } from "./profileActions";
import { LoyaltyFrame, LoyaltyRatings, LoyaltyTouches } from "./ProfileLoyaltyFeedback";
import { ThemaTabs } from "@/components/navigation";
import { PROFILE_SECTIONS, SECTION_JUMP_EVENT } from "./profileActionsModel";
import { useProfileActions } from "./profileActionsModel";

const DAY: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const DAY_TIME: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" };
const UNTIL: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };

const ACTION_KEYS = FOLLOW_UP_ACTION_KEYS;

/**
 * Lo que le ha funcionado a este cliente: de sus seguimientos ya cerrados con acción, con cuál volvió y con cuál no
 * (reunión con Gilbert: «a este cliente no le funcionan las promociones»). `null` si aún no hay de dónde decirlo.
 */
function useWhatWorkedLine(contacts: ClientFollowUp["contacts"], visits: readonly BookVisit[], now: Date): string | null {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const cases = followUpCasesOf(contacts, visits as readonly CaseVisit[], now).filter((item) => item.action !== null && item.status !== "waiting");
  if (cases.length === 0) return null;
  const actions = [...new Set(cases.map((item) => item.action as NonNullable<(typeof cases)[number]["action"]>))];
  const parts = actions.map((action) => {
    const own = cases.filter((item) => item.action === action);
    return t("book.works.clientItem", { action: t(ACTION_KEYS[action]), returned: formatNumber(own.filter((item) => item.status === "returned").length), closed: formatNumber(own.length) });
  });
  return t("book.works.client", { list: parts.join(" · ") });
}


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
  const data = relationship.data;
  // Cuántos hay en cada pestaña de «Lo que ha vivido con la barbería», como en las de Visitas.
  const satisfaction = useClientSatisfaction(detail.item.id);
  const touches = useClientTouchesQuery(detail.item.id);
  const counts = React.useMemo<Readonly<Record<ActivityTab, number>>>(
    () => ({
      ratings: satisfaction.items.length,
      touches: touches.data ? touchLogOf(detail.visits, touches.data.touches, now).rows.filter((row) => row.touch.kind !== "followUp").length : 0,
      messages: (data?.messages.length ?? 0) + (followUp.data?.contacts.length ?? 0),
    }),
    [satisfaction.items, touches.data, detail.visits, now, data, followUp.data],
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
            messages={data ? <ContactTimeline clientId={detail.item.id} data={data} followUp={followUp.data} pending={followUp.isPending} visits={detail.visits} now={now} embedded /> : <LoadingRegion><SkeletonList rows={5} /></LoadingRegion>}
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
const ACTIVITY_TABS: readonly ActivityTab[] = ["ratings", "touches", "messages"];

/**
 * Sus calificaciones, los momentos y campañas que le llegaron y lo que se le escribió, en una sola tarjeta con una
 * pestaña cada uno: son tres miradas a lo mismo —cómo le ha ido con la barbería— y apiladas ocupaban media pantalla.
 * Un enlace a «Lo que se le escribió» (`ficha-mensajes`, desde Métricas) abre su pestaña.
 */
function LoyaltyActivity({ ratings, touches, messages, counts }: { ratings: React.ReactNode; touches: React.ReactNode; messages: React.ReactNode; counts: Readonly<Record<ActivityTab, number>> }) {
  const t = useAppT();
  const [tab, setTab] = React.useState<ActivityTab>("ratings");
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const onJump = () => setTab("messages");
    node.addEventListener(SECTION_JUMP_EVENT, onJump);
    return () => node.removeEventListener(SECTION_JUMP_EVENT, onJump);
  }, []);
  const labels: Readonly<Record<ActivityTab, string>> = { ratings: t("book.v2.loyalty.ratingsTitle"), touches: t("book.v2.loyalty.touchesTitle"), messages: t("book.v2.loyalty.timelineTitle") };
  const panel: Readonly<Record<ActivityTab, React.ReactNode>> = { ratings, touches, messages };
  return (
    <div id={PROFILE_SECTIONS.messages} ref={ref} className="min-w-0 scroll-mt-24" data-testid="profile-loyalty-activity" data-tab={tab}>
      <InfoCard title={t("book.v2.loyalty.activityTitle")}>
        {/* En pantallas angostas la tira se desliza de lado en vez de cortarse. */}
        <div className="-mx-1 mb-5 overflow-x-auto px-1 pb-1">
          <ThemaTabs className="mb-0 w-max min-w-full" fitContent tabs={ACTIVITY_TABS.map((id) => ({ id, label: labels[id], badge: counts[id] }))} activeTabId={tab} onTabChange={(next) => setTab(next as ActivityTab)} />
        </div>
        {panel[tab]}
      </InfoCard>
    </div>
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
 * Al final, los huecos que está esperando (sus calificaciones tienen su tarjeta).
 */
function ContactTimeline({ clientId, data, followUp, pending, visits, now, embedded = false }: { clientId: string; data: CustomerRelationship; followUp: ClientFollowUp | undefined; pending: boolean; visits: readonly BookVisit[]; now: Date; embedded?: boolean }) {
  const t = useAppT();
  const act = useProfileActions();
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
      title: [t("book.v2.loyalty.followUp"), t(OUTCOME_KEYS[contact.outcome]), contact.action ? t(ACTION_KEYS[contact.action]) : null, contact.auto ? t("book.fu.plays.auto") : null].filter(Boolean).join(" · "),
      detail: [contact.by, contact.body].filter(Boolean).join(" · "),
      failed: false,
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const worked = useWhatWorkedLine(followUp?.contacts ?? [], visits, now);
  const setPause = (until: string | null) =>
    pause.mutate(
      { clientId, pausedUntil: until },
      {
        onSuccess: () => toast.success(until ? t("book.fu.pause.done") : t("book.fu.pause.resumed")),
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );

  return (
    <LoyaltyFrame
      embedded={embedded}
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
        {worked && (
          <p className="flex items-start gap-2 text-sm text-text-secondary" data-testid="profile-what-worked">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> {worked}
          </p>
        )}
        {pending ? (
          <LoadingRegion>
            <SkeletonList rows={3} />
          </LoadingRegion>
        ) : items.length === 0 ? (
          <EmptyLine text={t("book.v2.loyalty.timelineEmpty")} action={<FieldAction kind="add" label={t("book.act.write")} onClick={act.write} testId="profile-messages-write" />} />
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
    </LoyaltyFrame>
  );
}
