import * as React from "react";
import { Link } from "react-router";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { CONDUCT_REASON_KEYS } from "@/features/calendar/types";
import { formulaLine } from "@/features/customers/loyalty";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { SOURCE_KEYS } from "@/features/customers/customersUtils";
import type { CustomerDetail } from "@/features/customers/types";
import { Stat } from "@/features/team/teamShared";
import { REASON_KEYS, expectedIsPast, rhythmLabel } from "./bookModel";
import { followUpLinkOf } from "./nextAction";
import type { DropSeverity } from "./satisfaction/clientLabels";
import type { SatisfactionLine } from "./satisfaction/useSatisfactionLine";
import { barberStatsOf } from "./historyModel";
import type { PeekFactId, PeekLens, PeekStatId } from "./peekLens";
import type { BookDetail, BookRow } from "./types";
import { DAY_SLOTS, favoriteSlotOf, serviceStatsOf } from "./visitStats";

type MomentReason = NonNullable<BookRow["moment"]>;

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
const DAY_MONTH: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };
const TIME: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
const DAY_MS = 86_400_000;
const WEEKDAY: Intl.DateTimeFormatOptions = { weekday: "long" };
/** Un lunes cualquiera: de él salen los nombres de los días, en el idioma de quien mira. */
const A_MONDAY = new Date(2024, 0, 1, 12);
/** Desde aquí la ausencia se cuenta en meses. */
const MONTHS_FROM_DAYS = 60;
const STAT_COLS: Readonly<Record<number, string>> = { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4" };

const daysBetween = (from: Date, to: Date): number => Math.floor((to.getTime() - from.getTime()) / DAY_MS);

interface Fact {
  label: string;
  value: string;
  detail?: string;
  leading?: React.ReactNode;
  wrap?: boolean;
  /** Lo que hay que atender, en su color: rojo (una queja), naranja o amarillo (va empeorando, pero no tanto). */
  tone?: DropSeverity | null;
  /** Un enlace bajo el dato (abrir el momento). */
  action?: React.ReactNode;
}

export interface PeekLensCardProps {
  lens: PeekLens;
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  birthdayInDays: number | null;
  now: Date;
  formatMoney: (value: number) => string;
  /** Cómo vive sus visitas (Satisfacción); sin dato aún, no sale. */
  satisfaction?: SatisfactionLine | null;
  /** Su momento abierto en Fidelización (solo dueño y administrador). */
  moment?: MomentReason | null;
}

/**
 * La tarjeta de arriba del vistazo y sus cajitas de cifras, según el lente (`peekLens.ts`): la misma forma —cabecera
 * con el dato que manda, filas de etiqueta y valor, cifras cortas— con lo que importa de ese cliente hoy.
 */
export function PeekLensCard({ lens, detail, customer, nameOf, birthdayInDays, now, formatMoney, satisfaction = null, moment = null }: PeekLensCardProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { item, visits } = detail;
  const { state } = item;
  const missed = state.cancellations + state.noShows;
  const rhythm = state.rhythmDays === null ? null : rhythmLabel(state.rhythmDays);
  const rhythmText = rhythm ? t(rhythm.key, { count: rhythm.count }) : null;
  const avatarOf = (id: string | null) => detail.barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const avatar = (barberId: string | null) => {
    const name = nameOf(barberId);
    return name ? <CustomerAvatar name={name} avatarUrl={avatarOf(barberId)} size="sm" /> : undefined;
  };
  const relative = (iso: string) => {
    const days = daysBetween(new Date(iso), now);
    if (days === 0) return t("book.peek.today");
    return days > 0 ? t("book.peek.ago", { count: days }) : t("book.peek.in", { count: -days });
  };
  const completed = React.useMemo(() => visits.filter((visit) => visit.status === "completed").sort((a, b) => a.start.localeCompare(b.start)), [visits]);
  const share = (part: number) => `${formatNumber(Math.round((part / Math.max(1, completed.length)) * 100))}%`;

  const factOf = (id: PeekFactId): Fact | null => {
    switch (id) {
      case "misses": {
        if (missed === 0) return null;
        const lastMiss = visits.filter((visit) => visit.status === "cancelled" || visit.status === "noShow").sort((a, b) => b.start.localeCompare(a.start))[0];
        return {
          label: t("book.peek.fact.misses"),
          value: t("book.peek.fact.missesValue", { noShows: formatNumber(state.noShows), cancellations: formatNumber(state.cancellations) }),
          detail: lastMiss ? t("book.peek.fact.lastMiss", { date: formatDate(new Date(lastMiss.start), DATE) }) : undefined,
        };
      }
      case "conduct": {
        const conduct = customer?.conduct[0];
        if (!conduct) return null;
        return { label: t("book.peek.fact.conduct"), value: conduct.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · "), detail: conduct.text || undefined, wrap: true };
      }
      case "signedUp":
        return customer ? { label: t("book.peek.fact.signedUp"), value: formatDate(new Date(customer.createdAt), DATE), detail: relative(customer.createdAt) } : null;
      case "source":
        return customer?.source ? { label: t("book.peek.fact.source"), value: t(SOURCE_KEYS[customer.source]) } : null;
      case "referredBy":
        return customer?.referral?.referredBy ? { label: t("book.peek.fact.referredBy"), value: customer.referral.referredBy.name } : null;
      case "nextWith": {
        const next = state.nextAppointment;
        if (!next) return null;
        return {
          label: t("book.peek.fact.nextWith"),
          value: nameOf(next.barberId) ?? t("book.peek.fact.anyBarber"),
          detail: next.newToBarber ? t("book.peek.fact.newToBarber") : undefined,
          leading: avatar(next.barberId),
        };
      }
      case "firstVisit": {
        const first = completed[0];
        if (!first) return null;
        return {
          label: t("book.peek.fact.firstVisit"),
          value: formatDate(new Date(first.start), DATE),
          detail: [first.service, nameOf(first.barberId)].filter(Boolean).join(" · ") || undefined,
          leading: avatar(first.barberId),
        };
      }
      case "expected": {
        if (!state.condition) return null;
        return {
          label: expectedIsPast(state.condition.kind) ? t("book.peek.expectedPastLabel") : t("book.peek.expectedLabel"),
          value: formatDate(new Date(state.condition.expectedAt), DATE),
          detail: relative(state.condition.expectedAt),
        };
      }
      case "last": {
        const last = completed[completed.length - 1];
        return {
          label: t("book.peek.last"),
          value: state.lastVisitAt ? formatDate(new Date(state.lastVisitAt), DATE) : t("book.peek.unknown"),
          detail: [last?.service, nameOf(last?.barberId ?? null)].filter(Boolean).join(" · ") || undefined,
          leading: avatar(last?.barberId ?? null),
        };
      }
      case "formula": {
        const cut = customer?.lastCut;
        return cut ? { label: t("book.peek.lastFormula"), value: formulaLine(cut.formula) || cut.formula.notes || t("customers.cuts.photosOnly"), wrap: true } : null;
      }
      case "rhythmBefore":
        return rhythmText ? { label: t("book.peek.fact.rhythmBefore"), value: rhythmText } : null;
      case "rhythm":
        return rhythmText ? { label: t("book.peek.fact.rhythm"), value: rhythmText } : null;
      case "barber": {
        const top = barberStatsOf(visits).filter((row) => row.completed > 0).sort((a, b) => b.completed - a.completed)[0];
        const ownerId = state.relationship.kind === "barber" ? state.relationship.barberId : (top?.barberId ?? null);
        if (!ownerId || !nameOf(ownerId)) return null;
        const mine = completed.filter((visit) => visit.barberId === ownerId).length;
        return {
          label: state.relationship.kind === "barber" ? t("book.peek.fact.ownBarber") : lens.id === "lost" ? t("book.peek.fact.mostBarber") : t("book.peek.fact.mostBarberNow"),
          value: nameOf(ownerId)!,
          detail: t("book.v2.person.ofVisits", { share: share(mine) }),
          leading: avatar(ownerId),
        };
      }
      case "usualService": {
        const top = serviceStatsOf(completed)[0];
        return top ? { label: t("book.peek.fact.usualService"), value: top.service, detail: t("book.v2.person.ofVisits", { share: share(top.count) }) } : null;
      }
      case "usualSlot": {
        const favorite = favoriteSlotOf(completed);
        if (!favorite) return null;
        return {
          label: t("book.peek.fact.usualSlot"),
          value: formatDate(new Date(A_MONDAY.getTime() + favorite.weekday * DAY_MS), WEEKDAY),
          detail: t(`book.v2.visits.slot.${DAY_SLOTS[DAY_SLOTS.indexOf(favorite.slot)]}`),
        };
      }
      case "birthday": {
        if (!customer?.birthDate) return null;
        const [, month, day] = customer.birthDate.split("-").map(Number);
        return { label: t("book.peek.fact.birthday"), value: formatDate(new Date(now.getFullYear(), month - 1, day), DAY_MONTH) };
      }
    }
  };

  const rhythmEyebrow = rhythmText ? t("book.peek.lens.rhythmWith", { rhythm: rhythmText }) : t("book.peek.rhythm");
  const head = ((): { eyebrow: string; title: string } => {
    switch (lens.id) {
      case "blocked":
        return { eyebrow: t("book.peek.lens.blocked"), title: missed > 0 ? t("book.peek.lens.blockedTitle", { count: missed }) : t("book.restriction.blocked") };
      case "prospect":
        return { eyebrow: t("book.peek.lens.prospect"), title: t("book.peek.lens.prospectTitle") };
      case "upcoming": {
        const start = new Date(state.nextAppointment!.start);
        const when = `${formatDate(start, DATE)} · ${formatDate(start, TIME)}`;
        return { eyebrow: t("book.peek.lens.upcoming"), title: when.charAt(0).toUpperCase() + when.slice(1) };
      }
      case "firstTimer":
        return { eyebrow: t("book.peek.lens.firstTimer"), title: t("book.peek.lens.firstTimerTitle", { count: state.completedVisits }) };
      case "late": {
        const late = state.condition ? Math.max(1, daysBetween(new Date(state.condition.expectedAt), now)) : null;
        return { eyebrow: rhythmEyebrow, title: late ? t("book.peek.lens.lateTitle", { count: late }) : (rhythmText ?? t("book.rhythm.none")) };
      }
      case "due": {
        // Le toca: hace cuántos días le tocaba (o en cuántos le toca), sin la fecha suelta.
        const days = state.condition ? daysBetween(new Date(state.condition.expectedAt), now) : null;
        const title = days === null ? (rhythmText ?? t("book.rhythm.none")) : days === 0 ? t("book.peek.lens.dueToday") : days > 0 ? t("book.peek.lens.dueAgo", { count: days }) : t("book.peek.lens.dueIn", { count: -days });
        return { eyebrow: rhythmEyebrow, title };
      }
      case "lost": {
        const away = state.lastVisitAt ? daysBetween(new Date(state.lastVisitAt), now) : null;
        const title = away === null ? t("book.peek.lens.lost") : away >= MONTHS_FROM_DAYS ? t("book.peek.lens.lostMonths", { count: Math.round(away / 30) }) : t("book.peek.lens.lostDays", { count: away });
        return { eyebrow: t("book.peek.lens.lost"), title };
      }
      case "birthday": {
        const title = birthdayInDays === 0 ? t("book.peek.lens.birthdayToday") : birthdayInDays === 1 ? t("book.peek.lens.birthdayTomorrow") : t("book.peek.lens.birthdayIn", { count: birthdayInDays ?? 0 });
        return { eyebrow: t("book.peek.lens.birthday"), title };
      }
      case "regular": {
        // Al día: cuándo vuelve, contado en días; su ritmo va arriba.
        const days = state.condition ? daysBetween(now, new Date(state.condition.expectedAt)) : null;
        const title = days === null ? (rhythmText ?? t("book.rhythm.none")) : days <= 0 ? t("book.peek.lens.dueToday") : t("book.peek.lens.backIn", { count: days });
        return { eyebrow: rhythmEyebrow, title };
      }
    }
  })();

  // Lo de Fidelización va al pie de cualquier lente con visitas: cómo vive sus visitas y su momento abierto.
  const loyaltyFacts: (readonly [string, Fact])[] = [];
  if (lens.id !== "prospect" && satisfaction && !satisfaction.pending && !satisfaction.none)
    loyaltyFacts.push(["experience", { label: t("book.sat.profile.section"), value: satisfaction.value, detail: satisfaction.detail, tone: satisfaction.tone, wrap: true }]);
  if (moment)
    loyaltyFacts.push([
      "moment",
      {
        label: t("book.peek.fact.moment"),
        value: t(REASON_KEYS[moment]),
        action: (
          <Link to={followUpLinkOf(moment).path} className="text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" data-testid="book-peek-moment">
            {t("book.peek.fact.momentGo")}
          </Link>
        ),
      },
    ]);
  const facts: (readonly [string, Fact])[] = [...lens.facts.map((id) => [id, factOf(id)] as const).filter((entry): entry is readonly [PeekFactId, Fact] => entry[1] !== null), ...loyaltyFacts];
  const avgTicket = state.completedVisits === 0 ? null : Math.round(item.ltv / state.completedVisits);
  const statOf = (id: PeekStatId): { label: string; value: string } => {
    switch (id) {
      case "visits":
        return { label: t("book.peek.visits"), value: formatNumber(state.completedVisits) };
      case "ltv":
        return { label: t("book.peek.ltv"), value: formatMoney(item.ltv) };
      case "ticket":
        return { label: t("book.peek.ticket"), value: avgTicket === null ? "—" : formatMoney(avgTicket) };
      case "missed":
        return { label: t("book.peek.missed"), value: formatNumber(missed) };
      case "noShows":
        return { label: t("book.peek.noShows"), value: formatNumber(state.noShows) };
      case "cancellations":
        return { label: t("book.peek.cancellations"), value: formatNumber(state.cancellations) };
    }
  };

  return (
    <>
      {/* Lo que manda de este cliente hoy, en una tarjeta sin cajas dentro: filas separadas por líneas. */}
      <PanelCard testId="book-peek-facts" className="mx-0 border border-border/60 bg-surface bg-none p-card shadow-card sm:mx-0 sm:p-card">
        <div data-lens={lens.id} data-testid="book-peek-lens">
          <PanelCardHead eyebrow={head.eyebrow} title={head.title} />
        </div>
        {facts.length > 0 && (
          <dl className="divide-y divide-border/60 border-t border-border/60">
            {facts.map(([id, fact]) => (
              <FactRow key={id} {...fact} testId={`book-peek-fact-${id}`} />
            ))}
          </dl>
        )}
      </PanelCard>

      {lens.stats.length > 0 && (
        <div className={cn("grid grid-cols-2 gap-2", STAT_COLS[lens.stats.length])} data-testid="book-peek-numbers">
          {lens.stats.map((id) => {
            const stat = statOf(id);
            return (
              <Stat key={id} label={stat.label}>
                {stat.value}
              </Stat>
            );
          })}
        </div>
      )}
    </>
  );
}

const FACT_TONE: Readonly<Record<DropSeverity, string>> = { caution: "text-caution-text", warning: "text-warning-text", negative: "text-status-negative" };

/** Una fila de dato: la etiqueta a la izquierda y lo que dice a la derecha (con su barbero, si lo hay). */
function FactRow({ label, value, detail, leading, wrap = false, tone = null, action, testId }: Fact & { testId?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5" data-testid={testId}>
      <dt className="shrink-0 text-sm text-text-muted">{label}</dt>
      <dd className="flex min-w-0 items-center justify-end gap-2 text-right">
        {leading}
        <span className="flex min-w-0 flex-col">
          <span className={cn("text-sm font-medium first-letter:uppercase", tone ? FACT_TONE[tone] : "text-text-primary", !wrap && "truncate")}>{value}</span>
          {detail && <span className={cn("text-xs", tone ? cn(FACT_TONE[tone], "opacity-80") : "text-text-muted", !wrap && "truncate")}>{detail}</span>}
          {action}
        </span>
      </dd>
    </div>
  );
}
