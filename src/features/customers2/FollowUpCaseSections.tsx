import * as React from "react";
import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { ChevronDown } from "@/icons/glyphs/ChevronDown";
import { FlaskConical } from "@/icons/glyphs/FlaskConical";
import { History } from "@/icons/glyphs/History";
import { Lightbulb } from "@/icons/glyphs/Lightbulb";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { Phone } from "@/icons/glyphs/Phone";
import { Reply } from "@/icons/glyphs/Reply";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { Stepper, type StepperStep } from "@/components/navigation/Stepper";
import { DrawerSection } from "@/components/overlays";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Progress } from "@/components/ui/progress";
import { useMoney } from "@/features/calendar/calendarFormat";
import { cn } from "@/lib/utils";
import { REASON_KEYS } from "./bookModel";
import { OUTCOME_KEYS } from "./followUpModel";
import { useWayLabel } from "./useWayLabel";
import { REPLY_KEYS, STATUS_KEYS, STATUS_VARIANT, shownStatusOf, windowDayOf, type CaseMode } from "./followUpResultsModel";
import { wayOf, type CaseInsight, type RoundWithContacts } from "./followUpCaseModel";
import { useLoyaltyWayName } from "./ClientLoyaltySections";
import type { LoyaltyInsight } from "./clientLoyaltyModel";
import type { FollowUpContact, FollowUpRound, QueueItem } from "./followUpTypes";
import { StatusBadge } from "@/components/data-display";

const STAMP: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const NOTE = "mt-1 rounded-xl bg-surface-subtle px-3 py-2 text-sm text-text-secondary";

/* --- Cómo va --- */

interface CaseNowProps {
  mode: Exclude<CaseMode, "none">;
  title: string;
  lead: React.ReactNode;
  item: QueueItem | null;
  round: FollowUpRound | null;
}

/** En qué punto está: el estado en grande, qué sigue y el camino contactado → respondió → volvió. */
export function CaseNow({ mode, title, lead, item, round }: CaseNowProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const wayLabel = useWayLabel();
  const day = (iso: string) => formatDate(new Date(iso), STAMP);
  /* En la cola el camino arranca de cero, aunque haya seguimientos viejos. */
  const live = mode === "todo" || mode === "paused" ? null : round;
  const steps: StepperStep[] = (() => {
    if (!live) {
      const pending = item?.channel === "call" ? t("book.case.step.toCall") : t("book.case.step.toWrite");
      return [
        { id: "contact", label: t("book.case.step.contact"), description: pending, status: "current" },
        { id: "reply", label: t("book.case.step.reply"), status: "upcoming" },
        { id: "back", label: t("book.case.step.back"), status: "upcoming" },
      ];
    }
    if (live.heldOut) {
      return [
        { id: "contact", label: t("book.case.step.contact"), description: t("book.case.step.heldOut"), status: "complete" },
        { id: "reply", label: t("book.case.step.reply"), status: "upcoming" },
        { id: "back", label: t("book.case.step.back"), description: live.returnedAt ? day(live.returnedAt) : undefined, status: live.status === "returned" ? "complete" : "upcoming" },
      ];
    }
    const waiting = live.status === "waiting";
    const replied = live.response !== null && live.response !== "noAnswer";
    const span = windowDayOf(live);
    const left = Math.max(0, span.total - span.day);
    return [
      { id: "contact", label: t("book.case.step.contact"), description: `${wayLabel(wayOf(live))} · ${day(live.startedAt)}`, status: "complete" },
      {
        id: "reply",
        label: t("book.case.step.reply"),
        description: live.response ? t(REPLY_KEYS[live.response]) : waiting ? t("book.case.step.noReplyYet") : t("book.case.step.noReply"),
        status: live.response === "declined" ? "error" : replied || live.status === "returned" ? "complete" : waiting ? "current" : "error",
      },
      {
        id: "back",
        label: t("book.case.step.back"),
        description: live.returnedAt ? day(live.returnedAt) : waiting ? t("book.case.step.daysLeft", { count: left }) : t("book.case.step.notBack"),
        status: live.status === "returned" ? "complete" : waiting ? "upcoming" : "error",
      },
    ];
  })();
  const window = live && live.status === "waiting" ? windowDayOf(live) : null;
  const current = steps.findIndex((step) => step.status === "current");

  return (
    <PanelCard testId="follow-up-case-next">
      <PanelCardHead eyebrow={t("book.case.now")} title={title} lead={lead} />
      {/* En el celular los pasos van uno bajo otro: a lo ancho no caben sus descripciones. */}
      <Stepper steps={steps} current={current} size="sm" aria-label={t("book.case.now")} className="hidden sm:flex" />
      <Stepper steps={steps} current={current} size="sm" orientation="vertical" aria-label={t("book.case.now")} className="sm:hidden" />
      {window && (
        <div className="flex flex-col gap-1.5">
          <Progress value={(window.day / window.total) * 100} aria-label={t("book.case.window", { day: window.day, total: window.total })} />
          <Text size="xs" tone="muted">
            {t("book.case.window", { day: window.day, total: window.total })}
          </Text>
        </div>
      )}
    </PanelCard>
  );
}

/* --- Qué hacer --- */

export interface MoveView {
  id: string;
  icon: React.ReactNode;
  /** El nombre de la acción, el mismo del botón del pie. */
  label: string;
  why: string;
}

/**
 * Lo que conviene hacer y por qué, en orden: el primero es la recomendación. Es la explicación; los botones están
 * en el pie del panel, en el mismo orden.
 */
export function CaseMoves({ moves }: { moves: readonly MoveView[] }) {
  const t = useAppT();
  if (moves.length === 0) return null;
  return (
    <section aria-label={t("book.case.moves")} className="rounded-2xl border border-border/60 bg-surface p-3.5 shadow-card">
      <ul className="flex flex-col divide-y divide-border-subtle" data-testid="follow-up-case-moves">
        {moves.map((move, index) => (
          <li key={move.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0" data-move={move.id}>
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4", index === 0 ? "bg-primary/10 text-primary" : "bg-surface-subtle text-text-secondary")}>{move.icon}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex flex-wrap items-center gap-2">
                <Text size="sm" weight="semibold">
                  {move.label}
                </Text>
                {index === 0 && <Badge variant="secondary">{t("book.case.moves.recommended")}</Badge>}
              </span>
              <Text size="sm" tone="secondary">
                {move.why}
              </Text>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* --- Lo que le funciona --- */

/**
 * «Lo que le funciona»: lo de sus seguimientos y, debajo, lo que le llegó de Fidelización (momentos y campañas) y si lo
 * trajo. Con pocos seguimientos cerrados, Fidelización ya puede decir qué gancho le sirve.
 */
export function CaseWorks({ insight, loyalty = null }: { insight: CaseInsight; loyalty?: LoyaltyInsight | null }) {
  const t = useAppT();
  const wayLabel = useWayLabel();
  const loyaltyWayName = useLoyaltyWayName();
  const loyaltyWays = loyalty?.ways ?? [];
  if (insight.total === 0 && loyaltyWays.length === 0) return null;
  const verdict =
    insight.total === 0
      ? null
      : insight.verdict === "early"
        ? t("book.case.works.early", { count: insight.decided })
        : insight.verdict === "works" && insight.best
          ? t("book.case.works.works", { way: wayLabel(insight.best.way), returned: insight.best.returned, tries: insight.best.tries })
          : t("book.case.works.nothing", { count: insight.decided });
  const loyaltyVerdict = loyalty?.verdict === "works" && loyalty.best ? t("book.case.works.loyalty", { way: loyaltyWayName(loyalty.best), brought: loyalty.best.brought, tries: loyalty.best.tries }) : null;
  const stats: { label: string; value: string }[] = [
    { label: t("book.case.stat.rounds"), value: String(insight.total) },
    { label: t("book.case.stat.returned"), value: insight.decided > 0 ? t("book.case.works.rate", { returned: insight.returned, tries: insight.decided }) : "—" },
    { label: t("book.case.stat.replied"), value: t("book.case.works.rate", { returned: insight.replied, tries: insight.total }) },
    { label: t("book.case.stat.days"), value: insight.daysToReturn === null ? "—" : t("book.case.stat.daysValue", { count: insight.daysToReturn }) },
  ];
  const works = insight.verdict === "works" || loyaltyVerdict !== null;
  const tone = works ? "positive" : insight.total > 0 && insight.verdict === "nothing" ? "warning" : "neutral";
  return (
    <DrawerSection icon={Lightbulb} tone={tone} title={t("book.case.works")} hint={loyaltyWays.length > 0 ? t("book.case.works.hintLoyalty") : t("book.case.works.hint")}>
      <div className="flex flex-col gap-4" data-testid="follow-up-case-works" data-verdict={insight.verdict}>
        {verdict && (
          <Text size="sm" weight="medium">
            {verdict}
          </Text>
        )}
        {loyaltyVerdict && (
          <Text size="sm" weight="medium" data-testid="follow-up-case-works-loyalty">
            {loyaltyVerdict}
          </Text>
        )}
        {insight.total > 0 && (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex min-w-0 flex-col">
                <Text as="dt" size="xs" tone="muted">
                  {stat.label}
                </Text>
                <Text as="dd" weight="semibold" className="tabular-nums">
                  {stat.value}
                </Text>
              </div>
            ))}
          </dl>
        )}
        {insight.byWay.length > 0 && <WayBars rows={insight.byWay.map((row) => ({ key: row.way, label: wayLabel(row.way), hits: row.returned, tries: row.tries }))} />}
        {loyaltyWays.length > 0 && (
          <div className="flex flex-col gap-2.5" data-testid="follow-up-case-works-loyalty-ways">
            <Text size="xs" weight="medium" tone="muted">
              {t("book.case.works.fromLoyalty")}
            </Text>
            <WayBars rows={loyaltyWays.map((way) => ({ key: way.key, label: loyaltyWayName(way), hits: way.brought, tries: way.tries }))} />
          </div>
        )}
      </div>
    </DrawerSection>
  );
}

/** Cada forma de llegarle con cuántas veces sirvió: la barra y «n de m». */
function WayBars({ rows }: { rows: readonly { key: string; label: string; hits: number; tries: number }[] }) {
  const t = useAppT();
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <li key={row.key} className="flex items-center gap-3">
          <Text size="sm" className="w-36 shrink-0 truncate">
            {row.label}
          </Text>
          <Progress value={(row.hits / row.tries) * 100} className="flex-1" aria-label={row.label} />
          <Text size="xs" tone="muted" className="w-12 shrink-0 text-right tabular-nums">
            {t("book.case.works.rate", { returned: row.hits, tries: row.tries })}
          </Text>
        </li>
      ))}
    </ul>
  );
}

/* --- Sus seguimientos --- */

/** Todos sus seguimientos, del más nuevo al más viejo: cómo se le buscó, qué pasó y, al abrirlo, lo que se habló. */
export function CaseRounds({ rounds }: { rounds: readonly RoundWithContacts[] }) {
  const t = useAppT();
  return (
    <DrawerSection icon={History} tone="neutral" title={t("book.case.rounds")} hint={t("book.case.rounds.hint")} badge={rounds.length > 0 ? String(rounds.length) : undefined}>
      {rounds.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("book.case.history.empty")}
        </Text>
      ) : (
        <ul className="flex flex-col gap-2" data-testid="follow-up-case-history">
          {rounds.map((entry, index) => (
            <RoundRow key={entry.round.id} entry={entry} defaultOpen={index === 0} />
          ))}
        </ul>
      )}
    </DrawerSection>
  );
}

function RoundRow({ entry, defaultOpen }: { entry: RoundWithContacts; defaultOpen: boolean }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const money = useMoney();
  const wayLabel = useWayLabel();
  const { round, contacts } = entry;
  const status = shownStatusOf(round);
  const meta = [round.heldOut ? null : wayLabel(wayOf(round)), round.reason ? t(REASON_KEYS[round.reason]) : null, round.auto ? t("book.case.round.auto") : null].filter(Boolean).join(" · ");
  return (
    <li>
      <Collapsible defaultOpen={defaultOpen} className="rounded-xl border border-border-subtle">
        <CollapsibleTrigger className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <div className="flex min-w-0 flex-1 flex-col">
            <Text size="sm" weight="medium">
              {formatDate(new Date(round.startedAt), LONG)}
            </Text>
            <Text size="xs" tone="muted" truncate>
              {meta}
            </Text>
          </div>
          {round.revenue !== null && round.revenue > 0 && (
            <Text size="xs" tone="secondary" className="shrink-0 tabular-nums">
              {t("book.case.round.revenue", { amount: money(round.revenue) })}
            </Text>
          )}
          <StatusBadge vocabulary={STATUS_VARIANT} status={status} className="shrink-0" label={t(STATUS_KEYS[status])} />
          <ChevronDown className="size-4 shrink-0 text-text-muted transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-3 pb-3 pt-1">
          <RoundTimeline contacts={contacts} returnedAt={round.returnedAt} />
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

/** Lo que se habló en un seguimiento, con la vuelta arriba si volvió. */
function RoundTimeline({ contacts, returnedAt }: { contacts: readonly FollowUpContact[]; returnedAt: string | null }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const when = (iso: string) => formatDate(new Date(iso), STAMP);
  return (
    <Timeline>
      {returnedAt && <TimelineItem icon={<CalendarCheck />} tone="positive" title={t("book.res.status.returned")} time={when(returnedAt)} />}
      {contacts.map((contact) => {
        if (contact.outcome === "heldOut") return <TimelineItem key={contact.id} icon={<FlaskConical />} title={t("book.case.event.heldOut")} time={when(contact.at)} />;
        if (contact.outcome === "sent") {
          return (
            <TimelineItem key={contact.id} icon={<MessageCircle />} tone="primary" title={t("book.case.event.sent")} time={when(contact.at)} description={t("book.case.event.by", { by: contact.by })}>
              {contact.body && <p className={cn(NOTE, "line-clamp-3")}>{contact.body}</p>}
            </TimelineItem>
          );
        }
        const call = contact.channel === "call";
        const title: AppMessageKey = call ? "book.case.event.call" : "book.case.event.reply";
        return (
          <TimelineItem
            key={contact.id}
            icon={call ? <Phone /> : <Reply />}
            tone={contact.outcome === "booked" ? "positive" : contact.outcome === "declined" ? "negative" : "default"}
            title={t(title, { outcome: t(call ? OUTCOME_KEYS[contact.outcome] : REPLY_KEYS[contact.outcome]) })}
            time={when(contact.at)}
            description={t(call ? "book.case.event.by" : "book.case.event.replyBy", { by: contact.by })}
          >
            {contact.note && <p className={NOTE}>{contact.note}</p>}
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}
