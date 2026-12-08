import * as React from "react";
import { useNavigate } from "react-router";
import { CalendarCheck, CalendarPlus, ChevronDown, FlaskConical, MessageCircle, MoreHorizontal, Phone, Reply } from "lucide-react";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { DrawerShell } from "@/components/overlays";
import { PanelCard, PanelCardHead } from "@/components/panel";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { formatAgo } from "@/features/customers/customersUtils";
import { REASON_KEYS } from "./bookModel";
import { CALL_OUTCOMES, CALL_WHY_KEYS, OUTCOME_KEYS, PAUSE_DAYS, callWhyOf } from "./followUpModel";
import { REPLIES, REPLY_KEYS, STATUS_KEYS, caseModeOf, type CaseMode } from "./followUpResultsModel";
import type { CallOutcome, FollowUpContact, FollowUpReasonId, QueueItem, ResultCase } from "./followUpTypes";
import { useClientFollowUpQuery } from "./queries";
import { FollowUpReplyDialog } from "./FollowUpReplyDialog";
import { useFollowUpActions, type FollowUpTarget } from "./useFollowUpActions";

const WHEN: Intl.DateTimeFormatOptions = {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
};
/** En la línea de tiempo, corto: el panel es estrecho en el celular. */
const STAMP: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const DAY: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
};

export interface FollowUpCaseDrawerProps {
  /** El cliente abierto; `null` cierra el panel. */
  clientId: string | null;
  /** Su fila de «Por hacer», si está en la cola. */
  item: QueueItem | null;
  /** Su caso más reciente en «Resultados». */
  latest: ResultCase | null;
  canWrite: boolean;
  nameOf: (id: string | null) => string | null;
  onWrite: (item: QueueItem) => void;
  onClose: () => void;
}

/**
 * El caso de un cliente (docs/SEGUIMIENTO_REDISENO.md): en qué punto está, cuál es el siguiente paso, lo que se
 * habló con él y las acciones que tocan en ese punto, con un solo botón principal. Se abre desde las dos vistas.
 */
export function FollowUpCaseDrawer({ clientId, item, latest, canWrite, nameOf, onWrite, onClose }: FollowUpCaseDrawerProps) {
  const t = useAppT();
  const followUp = useClientFollowUpQuery(clientId ?? "");
  const discarded = Boolean(followUp.data?.case?.discardedAt);
  const mode = caseModeOf({ item, latest, discarded });
  const name = item?.name ?? latest?.name ?? "";
  const reason = item?.reason ?? latest?.reason ?? null;
  const assignee = item?.assignee ?? latest?.assignee ?? null;
  const subtitle = [reason ? t(REASON_KEYS[reason]) : null, assignee ? (nameOf(assignee.barberId) ?? t("book.fu.assignee.desk")) : null].filter(Boolean).join(" · ");

  return (
    <DrawerShell
      open={clientId !== null}
      onOpenChange={(open) => !open && onClose()}
      size="md"
      title={name}
      description={subtitle}
      leading={<CustomerAvatar name={name} avatarUrl={item?.avatarUrl ?? latest?.avatarUrl ?? null} />}
      headerActions={clientId ? <CaseActions part="menu" clientId={clientId} name={name} mode={mode} item={item} latest={latest} canWrite={canWrite} onWrite={onWrite} /> : null}
      actions={clientId ? <CaseActions part="buttons" clientId={clientId} name={name} mode={mode} item={item} latest={latest} canWrite={canWrite} onWrite={onWrite} /> : null}
    >
      <div className="flex flex-col gap-card" data-testid="follow-up-case" data-mode={mode}>
        {mode !== "none" && <NextStep mode={mode} item={item} latest={latest} canWrite={canWrite} />}
        <CaseFacts item={item} latest={latest} reason={reason} assigneeName={assignee ? (nameOf(assignee.barberId) ?? t("book.fu.assignee.desk")) : null} />
        <section aria-labelledby="follow-up-case-history" className="flex flex-col gap-stack">
          <Text as="h3" id="follow-up-case-history" weight="semibold">
            {t("book.case.history")}
          </Text>
          {followUp.isPending ? <Skeleton className="h-24 w-full rounded-xl" /> : <CaseHistory contacts={followUp.data?.contacts ?? []} latest={latest} />}
        </section>
      </div>
    </DrawerShell>
  );
}

const MODE_TITLE: Readonly<Record<Exclude<CaseMode, "none" | "paused">, AppMessageKey>> = {
  todo: "book.fu.queueTitle",
  discarded: "book.fu.left.discarded",
  ...STATUS_KEYS,
};

function NextStep({ mode, item, latest, canWrite }: { mode: Exclude<CaseMode, "none">; item: QueueItem | null; latest: ResultCase | null; canWrite: boolean }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const day = (iso: string) => formatDate(new Date(iso), DAY);
  const lead = (() => {
    switch (mode) {
      case "todo": {
        if (!item) return null;
        const why = callWhyOf(item);
        if (why) {
          const text = t(CALL_WHY_KEYS[why], {
            count: why === "misses" ? item.misses : item.attempts,
          });
          return t("book.case.next.call", {
            why: text.charAt(0).toLowerCase() + text.slice(1),
          });
        }
        if (!canWrite) return t("book.case.next.writeOwner");
        return item.offer
          ? t("book.case.next.write", {
              day: formatDate(new Date(item.offer.start), WHEN),
            })
          : t("book.case.next.writePlain");
      }
      case "paused":
        return item?.pausedUntil ? t("book.case.next.paused", { date: day(item.pausedUntil) }) : null;
      case "waiting":
        if (latest?.response === "later") return t("book.case.next.later");
        if (latest?.response === "booked") return t("book.case.next.booked");
        return latest ? t("book.case.next.waiting", { date: day(latest.windowEndsAt) }) : null;
      case "returned":
        return t("book.case.next.returned");
      case "notReturned":
        return latest ? t("book.case.next.notReturned", { date: day(latest.againAt) }) : null;
      case "heldOut":
        return latest ? t("book.case.next.heldOut", { date: day(latest.againAt) }) : null;
      case "discarded":
        return t("book.case.next.discarded");
    }
  })();
  const title = mode === "paused" ? t("book.fu.paused") : t(MODE_TITLE[mode]);
  return (
    <PanelCard testId="follow-up-case-next">
      <PanelCardHead eyebrow={t("book.case.next")} title={title} lead={lead} />
    </PanelCard>
  );
}

function CaseFacts({ item, latest, reason, assigneeName }: { item: QueueItem | null; latest: ResultCase | null; reason: FollowUpReasonId | null; assigneeName: string | null }) {
  const t = useAppT();
  const { formatRelativeTime } = useLocale();
  const channel = item?.channel ?? latest?.channel ?? null;
  const facts: { label: string; value: string }[] = [
    ...(reason ? [{ label: t("book.case.facts.reason"), value: t(REASON_KEYS[reason]) }] : []),
    ...(assigneeName ? [{ label: t("book.case.facts.assignee"), value: assigneeName }] : []),
    ...(channel
      ? [
          {
            label: t("book.case.facts.channel"),
            value: t(channel === "message" ? "book.fu.channel.message" : "book.fu.channel.call"),
          },
        ]
      : []),
    ...(item
      ? [
          {
            label: t("book.case.facts.lastVisit"),
            value: item.lastVisitAt ? formatAgo(item.lastVisitAt, formatRelativeTime) : t("book.case.facts.none"),
          },
        ]
      : []),
  ];
  if (facts.length === 0) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
      {facts.map((fact) => (
        <div key={fact.label} className="flex min-w-0 flex-col">
          <Text as="dt" size="xs" tone="muted">
            {fact.label}
          </Text>
          <Text as="dd" weight="medium" truncate>
            {fact.value}
          </Text>
        </div>
      ))}
    </dl>
  );
}

function CaseHistory({ contacts, latest }: { contacts: readonly FollowUpContact[]; latest: ResultCase | null }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const when = (iso: string) => formatDate(new Date(iso), STAMP);
  const returned = latest?.status === "returned" && latest.returnedAt ? latest.returnedAt : null;
  if (contacts.length === 0 && !returned) {
    return (
      <Text size="sm" tone="muted">
        {t("book.case.history.empty")}
      </Text>
    );
  }
  return (
    <Timeline data-testid="follow-up-case-history">
      {returned && (
        <TimelineItem
          icon={<CalendarCheck />}
          tone="positive"
          title={t("book.res.status.returned")}
          description={t("book.res.detail.returned", {
            date: formatDate(new Date(returned), DAY),
          })}
        />
      )}
      {contacts.map((contact) => {
        if (contact.outcome === "heldOut")
          return <TimelineItem key={contact.id} icon={<FlaskConical />} title={t("book.case.event.heldOut")} time={when(contact.at)} description={contact.reason ? t(REASON_KEYS[contact.reason]) : undefined} />;
        if (contact.outcome === "sent") {
          return (
            <TimelineItem key={contact.id} icon={<MessageCircle />} tone="primary" title={t("book.case.event.sent")} time={when(contact.at)} description={t("book.case.event.by", { by: contact.by })}>
              {contact.body && <p className="mt-1 line-clamp-3 rounded-xl bg-surface-subtle px-3 py-2 text-sm text-text-secondary">{contact.body}</p>}
            </TimelineItem>
          );
        }
        if (contact.channel === "call")
          return (
            <TimelineItem
              key={contact.id}
              icon={<Phone />}
              tone={contact.outcome === "booked" ? "positive" : "default"}
              title={t("book.case.event.call", { outcome: t(OUTCOME_KEYS[contact.outcome]) })}
              time={when(contact.at)}
              description={t("book.case.event.by", { by: contact.by })}
            >
              {contact.note && <p className="mt-1 rounded-xl bg-surface-subtle px-3 py-2 text-sm text-text-secondary">{contact.note}</p>}
            </TimelineItem>
          );
        return (
          <TimelineItem
            key={contact.id}
            icon={<Reply />}
            tone={contact.outcome === "booked" ? "positive" : contact.outcome === "declined" ? "negative" : "default"}
            title={t("book.case.event.reply", {
              outcome: t(REPLY_KEYS[contact.outcome]),
            })}
            time={when(contact.at)}
            description={t("book.case.event.replyBy", { by: contact.by })}
          >
            {contact.note && <p className="mt-1 rounded-xl bg-surface-subtle px-3 py-2 text-sm text-text-secondary">{contact.note}</p>}
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}

interface CaseActionsProps {
  /** `menu`: «Más acciones», en la cabecera; `buttons`: el botón principal y «Agendar», en el pie. */
  part: "menu" | "buttons";
  clientId: string;
  name: string;
  mode: CaseMode;
  item: QueueItem | null;
  latest: ResultCase | null;
  canWrite: boolean;
  onWrite: (item: QueueItem) => void;
}

/** Un solo botón principal por punto del caso; lo demás, en «Agendar» y en el menú de más acciones. */
function CaseActions({ part, clientId, name, mode, item, latest, canWrite, onWrite }: CaseActionsProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const actions = useFollowUpActions();
  const target: FollowUpTarget = { clientId, name };
  const openProfile = () => navigate(`/clientes/${clientId}`);
  const book = () => navigate(`/calendario?cliente=${clientId}`);
  const replyChannel = latest?.channel === "call" ? "call" : "whatsapp";
  const [replying, setReplying] = React.useState(false);
  /** La respuesta a un mensaje se anota en el modal (lista + lo que dijo); la de una llamada, en su menú. */
  const replyButton = (
    <>
      <Button onClick={() => setReplying(true)} disabled={actions.busy} data-testid="follow-up-case-log-whatsapp">
        <Reply /> {t("book.res.action.reply")}
      </Button>
      <FollowUpReplyDialog target={replying ? { name } : null} onClose={() => setReplying(false)} onSubmit={(outcome, note) => actions.log([target], outcome, "whatsapp", note || undefined)} />
    </>
  );

  const logItems = (channel: "call" | "whatsapp") =>
    (channel === "call" ? CALL_OUTCOMES : REPLIES).map((outcome: CallOutcome) => (
      <DropdownMenuItem key={`${channel}-${outcome}`} onSelect={() => actions.log([target], outcome, channel)}>
        {t(channel === "call" ? OUTCOME_KEYS[outcome] : REPLY_KEYS[outcome])}
      </DropdownMenuItem>
    ));
  const logMenu = (channel: "call" | "whatsapp", label: string, primary: boolean) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={primary ? "default" : "outline"} disabled={actions.busy} data-testid={`follow-up-case-log-${channel}`}>
          {channel === "call" ? <Phone /> : <Reply />} {label} <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">{logItems(channel)}</DropdownMenuContent>
    </DropdownMenu>
  );
  const bookButton = (primary = false) => (
    <Button variant={primary ? "default" : "outline"} onClick={book}>
      <CalendarPlus /> {t("book.fu.action.book")}
    </Button>
  );
  const more = (entries: React.ReactNode) =>
    part !== "menu" ? null : (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={t("book.case.more")} data-testid="follow-up-case-more">
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">{entries}</DropdownMenuContent>
      </DropdownMenu>
    );
  /** En el pie no va el menú; en la cabecera, solo el menú. */
  const only = (buttons: React.ReactNode) => (part === "buttons" ? buttons : null);
  const profileEntry = <DropdownMenuItem onSelect={openProfile}>{t("book.case.openProfile")}</DropdownMenuItem>;
  const discardEntry = (
    <DropdownMenuItem className="text-destructive" onSelect={() => actions.discard([target])}>
      {t("book.fu.action.discard")}
    </DropdownMenuItem>
  );

  switch (mode) {
    case "todo": {
      if (!item) return null;
      const writes = canWrite && item.channel === "message";
      return (
        <>
          {more(
            <>
              {writes && (
                <>
                  <DropdownMenuLabel>{t("book.fu.action.call")}</DropdownMenuLabel>
                  {logItems("call")}
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onSelect={() => actions.pause([target], PAUSE_DAYS.week)}>{t("book.fu.pause.week")}</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => actions.pause([target], PAUSE_DAYS.month)}>{t("book.fu.pause.month")}</DropdownMenuItem>
              {profileEntry}
              <DropdownMenuSeparator />
              {discardEntry}
            </>,
          )}
          {only(
            <>
              {bookButton()}
              {writes ? (
                <Button onClick={() => onWrite(item)} data-testid="follow-up-case-write">
                  <MessageCircle /> {t("book.case.write")}
                </Button>
              ) : (
                logMenu("call", t("book.fu.action.call"), true)
              )}
            </>,
          )}
        </>
      );
    }
    case "paused":
      return (
        <>
          {more(
            <>
              {profileEntry}
              {discardEntry}
            </>,
          )}
          {only(
            <Button onClick={() => actions.resume([target])} disabled={actions.busy}>
              {t("book.fu.pause.resume")}
            </Button>,
          )}
        </>
      );
    case "waiting":
      return (
        <>
          {more(
            <>
              {replyChannel === "whatsapp" && (
                <>
                  <DropdownMenuLabel>{t("book.fu.action.call")}</DropdownMenuLabel>
                  {logItems("call")}
                  <DropdownMenuSeparator />
                </>
              )}
              {profileEntry}
              {discardEntry}
            </>,
          )}
          {only(
            <>
              {bookButton()}
              {replyChannel === "whatsapp" ? replyButton : logMenu("call", t("book.res.action.reply"), true)}
            </>,
          )}
        </>
      );
    case "notReturned":
      return (
        <>
          {more(
            <>
              {profileEntry}
              {discardEntry}
            </>,
          )}
          {only(bookButton(true))}
        </>
      );
    case "discarded":
      return (
        <>
          {more(profileEntry)}
          {only(
            <Button onClick={() => actions.reopen(target)} disabled={actions.busy}>
              {t("book.case.reopen")}
            </Button>,
          )}
        </>
      );
    default:
      return only(<Button onClick={openProfile}>{t("book.case.openProfile")}</Button>);
  }
}
