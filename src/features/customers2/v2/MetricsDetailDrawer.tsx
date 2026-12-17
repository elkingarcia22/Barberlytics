import * as React from "react";
import { ArrowRight } from "@/icons/glyphs/ArrowRight";
import { Gift } from "@/icons/glyphs/Gift";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { Package } from "@/icons/glyphs/Package";
import { Phone } from "@/icons/glyphs/Phone";
import { Search } from "@/icons/glyphs/Search";
import { Wallet } from "@/icons/glyphs/Wallet";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { DrawerShell } from "@/components/overlays";
import { PanelField } from "@/components/panel";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MESSAGE_KIND_KEYS } from "@/features/calendar/messages";
import { matchesSearchText } from "@/lib/search/personSearch";
import { OUTCOME_KEYS } from "../followUpModel";
import type { BookVisit } from "../types";
import { serviceStatsOf } from "../visitStats";
import type { LoyaltyNumbers } from "./loyaltyNumbers";
import { PROFILE_SECTIONS, useProfileActions } from "./profileActionsModel";
import type { VisitList } from "./VisitListDrawer";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const WHEN: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };

/** Lo que se abre al tocar una cifra de Métricas que no es una lista de visitas. */
export type MetricsDetail = { kind: "services"; completed: readonly BookVisit[] } | { kind: "membership" | "favor" | "brought" | "messages"; numbers: LoyaltyNumbers };

interface MetricsDetailDrawerProps {
  detail: MetricsDetail | null;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
  /** Desde un servicio, sus visitas en la lista de siempre. */
  onOpenList: (list: VisitList) => void;
  onClose: () => void;
}

/**
 * El detalle de una cifra de Métricas, ordenado, antes de ir a otra pestaña: los servicios que pide, su membresía, lo que
 * tiene a favor, a quién trajo y lo que se le escribió. Al pie, el camino a la pestaña donde vive todo.
 */
export function MetricsDetailDrawer({ detail, nameOf, showMoney, formatMoney, onOpenList, onClose }: MetricsDetailDrawerProps) {
  const t = useAppT();
  const act = useProfileActions();
  const go = (run: () => void) => {
    onClose();
    run();
  };
  const head = !detail
    ? null
    : {
        services: { title: t("book.v2.visits.kpiServices"), more: t("book.act.seeInVisits"), run: () => act.openVisits({ subTab: "servicios" }) },
        membership: { title: t("customers.rel.membership"), more: t("book.act.seeLoyalty"), run: () => act.openTab("relacion", PROFILE_SECTIONS.wallet) },
        favor: { title: t("book.v2.loyalty.inFavor"), more: t("book.act.seeLoyalty"), run: () => act.openTab("relacion", PROFILE_SECTIONS.wallet) },
        brought: { title: t("customers.referral.brought"), more: t("book.act.seeReferrals"), run: () => act.openTab("relacion", PROFILE_SECTIONS.referrals) },
        messages: { title: t("book.v2.loyalty.written"), more: t("book.act.seeMessages"), run: () => act.openTab("relacion", PROFILE_SECTIONS.messages) },
      }[detail.kind];

  return (
    <DrawerShell open={detail !== null} onOpenChange={(open) => !open && onClose()} size="lg" title={head?.title}>
      {detail && head && (
        <div className="flex flex-col gap-stack" data-testid={`metrics-detail-${detail.kind}`}>
          {detail.kind === "services" && <ServicesDetail completed={detail.completed} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} onService={(service, visits) => go(() => onOpenList({ title: service, visits }))} />}
          {detail.kind === "membership" && <MembershipDetail numbers={detail.numbers} showMoney={showMoney} formatMoney={formatMoney} />}
          {detail.kind === "favor" && <FavorDetail numbers={detail.numbers} showMoney={showMoney} formatMoney={formatMoney} />}
          {detail.kind === "brought" && <BroughtDetail numbers={detail.numbers} showMoney={showMoney} formatMoney={formatMoney} />}
          {detail.kind === "messages" && <MessagesDetail numbers={detail.numbers} />}
          {/* Más allá de este detalle: la pestaña donde vive todo. */}
          <div className="flex justify-end border-t border-border/60 pt-stack">
            <Button variant="outline" onClick={() => go(head.run)} data-testid="metrics-detail-more">
              {head.more} <ArrowRight />
            </Button>
          </div>
        </div>
      )}
    </DrawerShell>
  );
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <span className="relative">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-muted" />
      <Input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-8 pl-8" />
    </span>
  );
}

/** Los servicios que pide, del más pedido al menos: cuántas veces, su parte, con quién y la última vez. Tocar uno abre sus visitas. */
function ServicesDetail({ completed, nameOf, showMoney, formatMoney, onService }: { completed: readonly BookVisit[]; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string; onService: (service: string, visits: BookVisit[]) => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [query, setQuery] = React.useState("");
  const services = React.useMemo(() => serviceStatsOf([...completed]), [completed]);
  const rows = services.filter((row) => matchesSearchText(`${row.service} ${row.barbers.map((barber) => nameOf(barber.barberId) ?? "").join(" ")}`, query));
  return (
    <>
      <SearchBox value={query} onChange={setQuery} placeholder={t("book.v2.visits.searchService")} />
      <Text size="sm" tone="secondary">
        {t("book.act.servicesCount", { shown: formatNumber(rows.length), total: formatNumber(services.length) })}
      </Text>
      {rows.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("book.emptyFiltered")}
        </Text>
      ) : (
        <ListItemGroup data-testid="metrics-services-rows">
          {rows.map((row) => {
            const top = row.barbers[0] ? nameOf(row.barbers[0].barberId) : null;
            return (
              <ListItem
                key={row.service}
                title={row.service}
                description={[t("book.act.serviceTimes", { count: formatNumber(row.count), share: formatNumber(Math.round(row.share * 100)) }), top ? t("book.act.serviceMostWith", { name: top }) : null, t("book.act.serviceLast", { date: formatDate(new Date(row.lastAt), DATE) })].filter(Boolean).join(" · ")}
                meta={showMoney ? formatMoney(row.total) : undefined}
                onClick={() => onService(row.service, completed.filter((visit) => visit.service === row.service))}
              />
            );
          })}
        </ListItemGroup>
      )}
    </>
  );
}

/** Su membresía: cómo va hacia la cortesía, cuántas tiene listas y qué es. */
function MembershipDetail({ numbers, showMoney, formatMoney }: { numbers: LoyaltyNumbers; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const { membership } = numbers.data;
  if (!membership) return <Text tone="muted">{t("customers.rel.walletEmpty")}</Text>;
  const left = Math.max(0, membership.every - membership.progress);
  return (
    <div className="flex flex-col gap-2">
      <ol className="flex flex-wrap gap-2" aria-label={t("customers.rel.membershipAria", { progress: membership.progress, every: membership.every })}>
        {Array.from({ length: membership.every }, (_, index) => (
          <li key={index} className={`flex size-9 items-center justify-center rounded-full border text-xs font-semibold tabular-nums ${index < membership.progress ? "border-primary bg-primary/15 text-primary" : "border-dashed border-border text-text-muted"}`}>
            {index === membership.every - 1 ? <Gift className="size-4" /> : index + 1}
          </li>
        ))}
      </ol>
      <PanelField eyebrow={t("customers.rel.membership")} value={`${formatNumber(membership.progress)} / ${formatNumber(membership.every)}`} detail={left > 0 ? t("customers.rel.membershipLeft", { count: left, reward: membership.reward }) : undefined} icon="award" />
      <PanelField eyebrow={t("customers.rel.courtesy")} value={membership.available > 0 ? t("customers.rel.membershipReady", { count: membership.available, reward: membership.reward }) : t("book.act.noCourtesy")} detail={showMoney ? formatMoney(membership.rewardValue) : undefined} icon="star" />
    </div>
  );
}

/** Lo que tiene a favor: paquetes con sus sesiones, saldo y tarjetas de regalo. */
function FavorDetail({ numbers, showMoney, formatMoney }: { numbers: LoyaltyNumbers; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { packages, credit, giftCards } = numbers.data;
  if (packages.length === 0 && credit <= 0 && giftCards.length === 0) return <Text tone="muted">{t("customers.rel.walletEmpty")}</Text>;
  return (
    <ListItemGroup data-testid="metrics-favor-rows">
      {packages.map((item) => (
        <ListItem key={item.id} leading={<Package className="size-5 text-text-muted" />} title={item.name} description={t("customers.rel.packageLeft", { count: item.remaining, total: item.total, service: item.service, date: formatDate(new Date(item.expiresAt), DATE) })} />
      ))}
      {credit > 0 && <ListItem leading={<Wallet className="size-5 text-text-muted" />} title={t("customers.rel.credit")} meta={showMoney ? formatMoney(credit) : undefined} />}
      {giftCards.map((card) => (
        <ListItem key={card.code} leading={<Gift className="size-5 text-text-muted" />} title={t("customers.rel.giftFor", { name: card.recipientName })} description={showMoney ? t("customers.rel.giftBalance", { balance: formatMoney(card.balance), initial: formatMoney(card.initial) }) : undefined} />
      ))}
    </ListItemGroup>
  );
}

/** A quién trajo: su código, cuántos llegaron con él, cuántos ya cuentan y lo que ganó; y quién lo trajo a él. */
function BroughtDetail({ numbers, showMoney, formatMoney }: { numbers: LoyaltyNumbers; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const referral = numbers.customer.referral;
  if (!referral) return <Text tone="muted">{t("book.v2.loyalty.broughtHint")}</Text>;
  return (
    <div className="flex flex-col gap-2" data-testid="metrics-brought">
      <PanelField eyebrow={t("customers.referral.code")} value={referral.code} icon="ticket" />
      <PanelField eyebrow={t("customers.referral.brought")} value={t("customers.referral.broughtCount", { count: referral.referred })} detail={t("book.act.broughtRewarded", { count: formatNumber(referral.rewarded) })} icon="users" />
      {showMoney && <PanelField eyebrow={t("book.act.broughtEarned")} value={formatMoney(referral.earned)} icon="award" />}
      <PanelField eyebrow={t("customers.referral.referredBy")} value={referral.referredBy?.name ?? ""} placeholder={t("book.v2.loyalty.nobody")} icon="link" />
    </div>
  );
}

/** Lo que se le escribió: avisos de sus citas y seguimiento, del más nuevo al más viejo, con buscador y por canal. */
function MessagesDetail({ numbers }: { numbers: LoyaltyNumbers }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const [query, setQuery] = React.useState("");
  const [kind, setKind] = React.useState<"all" | "notice" | "followUp">("all");
  const items = React.useMemo(
    () =>
      [
        ...numbers.data.messages.map((message) => ({ id: message.id, at: message.at, group: "notice" as const, title: t(MESSAGE_KIND_KEYS[message.kind]), detail: [message.channel === "sms" ? "SMS" : "WhatsApp", message.status === "failed" ? t("calendar.messages.status.failed") : t("calendar.messages.status.sent")].join(" · "), failed: message.status === "failed" })),
        ...numbers.followUp.map((contact) => ({ id: contact.id, at: contact.at, group: "followUp" as const, title: t("book.act.followUpContact", { outcome: t(OUTCOME_KEYS[contact.outcome]) }), detail: [contact.channel === "call" ? t("book.fu.channel.call") : "WhatsApp", contact.by].join(" · "), failed: false })),
      ].sort((a, b) => b.at.localeCompare(a.at)),
    [numbers, t]
  );
  const rows = items.filter((item) => (kind === "all" || item.group === kind) && matchesSearchText(`${item.title} ${item.detail}`, query));
  const count = (group: "notice" | "followUp") => items.filter((item) => item.group === group).length;
  return (
    <>
      <SearchBox value={query} onChange={setQuery} placeholder={t("book.act.searchMessages")} />
      <div role="group" aria-label={t("book.act.messagesKind")} className="flex flex-wrap gap-1.5">
        {(["all", "notice", "followUp"] as const).map((id) => (
          <Button key={id} size="xs" variant={kind === id ? "default" : "outline"} aria-pressed={kind === id} onClick={() => setKind(id)}>
            {t(id === "all" ? "book.stage.all" : id === "notice" ? "book.act.messagesNotices" : "book.act.messagesFollowUp")} <span className="tabular-nums opacity-70">{formatNumber(id === "all" ? items.length : count(id))}</span>
          </Button>
        ))}
      </div>
      {rows.length === 0 ? (
        <Text size="sm" tone="muted">
          {items.length === 0 ? t("book.act.noMessages") : t("book.emptyFiltered")}
        </Text>
      ) : (
        <ListItemGroup data-testid="metrics-messages-rows">
          {rows.map((item) => (
            <ListItem
              key={item.id}
              leading={item.group === "followUp" ? <Phone className="size-5 text-text-muted" /> : <MessageCircle className="size-5 text-text-muted" />}
              title={item.title}
              description={item.detail}
              meta={formatDate(new Date(item.at), WHEN)}
              actions={item.failed ? <Badge variant="negative">{t("calendar.messages.status.failed")}</Badge> : undefined}
            />
          ))}
        </ListItemGroup>
      )}
    </>
  );
}
