import * as React from "react";
import { useNavigate } from "react-router";
import { CalendarPlus, MessageCircle, MoreHorizontal, PauseCircle, Phone, Play, Reply, RotateCcw, Trash2, UserRound } from "lucide-react";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { DrawerShell } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { REASON_KEYS } from "./bookModel";
import { CALL_OUTCOMES, CALL_WHY_KEYS, OUTCOME_KEYS, PAUSE_DAYS, callWhyOf } from "./followUpModel";
import { STATUS_KEYS, caseModeOf, type CaseMode } from "./followUpResultsModel";
import { caseInsightOf, nextMovesOf, roundsWithContacts, type Move, type MoveWhy } from "./followUpCaseModel";
import { CaseMoves, CaseNow, CaseRounds, CaseWorks, type MoveView } from "./FollowUpCaseSections";
import { useWayLabel } from "./useWayLabel";
import type { FollowUpRound, QueueItem, ResultCase } from "./followUpTypes";
import { useClientFollowUpQuery } from "./queries";
import { FollowUpReplyDialog } from "./FollowUpReplyDialog";
import { useFollowUpActions, type FollowUpTarget } from "./useFollowUpActions";

const WHEN: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };
const DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" };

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
 * El seguimiento de un cliente (docs/SEGUIMIENTO_REDISENO.md), para verlo y actuar sin salir de la tabla:
 * - **Cómo va**: en qué punto está y el camino contactado → respondió → volvió de este seguimiento.
 * - **Qué hacer**: las acciones que tocan ahora, cada una con su porqué; la primera es la recomendada.
 * - **Lo que le funciona**: de sus seguimientos anteriores, qué lo hizo volver (o que aún no se puede saber).
 * - **Sus seguimientos**: cada vez que se le buscó, cómo y qué pasó, con lo que se habló.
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

  const rounds = React.useMemo(() => followUp.data?.rounds ?? [], [followUp.data]);
  const insight = React.useMemo(() => caseInsightOf(rounds), [rounds]);
  const history = React.useMemo(() => roundsWithContacts(rounds, followUp.data?.contacts ?? []), [rounds, followUp.data]);
  /* El seguimiento en curso: el del servidor si ya llegó; si no, el de la fila. */
  const round: FollowUpRound | null = rounds[0] ?? latest;
  const lastNote = followUp.data?.contacts.find((contact) => contact.note)?.note ?? null;
  const lead = useCaseLead(mode, item, latest, canWrite);
  const moves = nextMovesOf({ mode, item, latest: round, insight, canWrite });

  return (
    <DrawerShell
      open={clientId !== null}
      onOpenChange={(open) => !open && onClose()}
      size="lg"
      title={name}
      description={subtitle}
      leading={<CustomerAvatar name={name} avatarUrl={item?.avatarUrl ?? latest?.avatarUrl ?? null} />}
      headerActions={clientId ? <CaseMenu clientId={clientId} name={name} mode={mode} moves={moves} /> : null}
    >
      <div className="flex flex-col gap-card" data-testid="follow-up-case" data-mode={mode}>
        {mode !== "none" && <CaseNow mode={mode} title={mode === "paused" ? t("book.fu.paused") : t(MODE_TITLE[mode])} lead={lead} item={item} round={round} />}
        {clientId && <MovesFor clientId={clientId} name={name} item={item} moves={moves} lastNote={lastNote} replyChannel={round?.channel === "call" ? "call" : "whatsapp"} onWrite={onWrite} />}
        {followUp.isPending ? (
          <Skeleton className="h-40 w-full rounded-xl" />
        ) : (
          <>
            <CaseWorks insight={insight} />
            <CaseRounds rounds={history} />
          </>
        )}
      </div>
    </DrawerShell>
  );
}

const MODE_TITLE: Readonly<Record<Exclude<CaseMode, "none" | "paused">, AppMessageKey>> = {
  todo: "book.fu.queueTitle",
  discarded: "book.fu.left.discarded",
  ...STATUS_KEYS,
};

/** Qué sigue, en una línea, según el punto del caso. */
function useCaseLead(mode: CaseMode, item: QueueItem | null, latest: ResultCase | null, canWrite: boolean): string | null {
  const t = useAppT();
  const { formatDate } = useLocale();
  const day = (iso: string) => formatDate(new Date(iso), DAY);
  switch (mode) {
    case "todo": {
      if (!item) return null;
      const why = callWhyOf(item);
      if (why) {
        const text = t(CALL_WHY_KEYS[why], { count: why === "misses" ? item.misses : item.attempts });
        return t("book.case.next.call", { why: text.charAt(0).toLowerCase() + text.slice(1) });
      }
      if (!canWrite) return t("book.case.next.writeOwner");
      return item.offer ? t("book.case.next.write", { day: formatDate(new Date(item.offer.start), WHEN) }) : t("book.case.next.writePlain");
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
    case "none":
      return null;
  }
}

/** El porqué de una acción, en palabras. */
function useWhyText(item: QueueItem | null, lastNote: string | null): (why: MoveWhy, id: Move["id"]) => string {
  const t = useAppT();
  const { formatDate } = useLocale();
  const wayLabel = useWayLabel();
  const withNote = (text: string) => (lastNote ? `${text} «${lastNote}»` : text);
  return (why, id) => {
    switch (why.kind) {
      case "callWhy":
        return t(CALL_WHY_KEYS[why.why], { count: why.why === "misses" ? (item?.misses ?? 0) : (item?.attempts ?? 0) });
      case "works":
        return t("book.case.why.works", { way: wayLabel(why.way), returned: why.returned, tries: why.tries });
      case "offer":
        return t("book.case.why.offer", { day: formatDate(new Date(why.start), WHEN) });
      case "plain":
        return t(id === "logCall" ? "book.case.why.plainCall" : "book.case.why.plainWrite");
      case "noReply":
        return t("book.case.why.noReply", { count: why.days });
      case "giveUp":
        return t("book.case.why.giveUp", { count: why.count });
      case "later":
        return withNote(t("book.case.why.later"));
      case "booked":
        return withNote(t("book.case.why.booked"));
      case "logReply":
      case "declined":
      case "notNow":
      case "maybeBook":
      case "paused":
      case "returned":
      case "discarded":
      case "ownerWrites":
        return t(`book.case.why.${why.kind}` as AppMessageKey);
    }
  };
}

interface MovesForProps {
  clientId: string;
  name: string;
  item: QueueItem | null;
  moves: readonly Move[];
  lastNote: string | null;
  replyChannel: "call" | "whatsapp";
  onWrite: (item: QueueItem) => void;
}

/** Cada acción sugerida con su control: botón, menú de resultado o el modal de la respuesta. */
function MovesFor({ clientId, name, item, moves, lastNote, replyChannel, onWrite }: MovesForProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const actions = useFollowUpActions();
  const whyText = useWhyText(item, lastNote);
  const [replying, setReplying] = React.useState(false);
  const target: FollowUpTarget = { clientId, name };
  const variant = (primary: boolean) => (primary ? "default" : "outline");

  const callMenu = (primary: boolean) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant={variant(primary)} disabled={actions.busy} data-testid="follow-up-case-log-call">
          <Phone /> {t("book.fu.action.call")}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {CALL_OUTCOMES.map((outcome) => (
          <DropdownMenuItem key={outcome} onSelect={() => actions.log([target], outcome, "call")}>
            {t(OUTCOME_KEYS[outcome])}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const views: MoveView[] = moves.map((move): MoveView => {
    const why = whyText(move.why, move.id);
    switch (move.id) {
      case "write":
        return {
          id: move.id,
          icon: <MessageCircle />,
          why,
          control: (primary) => (
            <Button size="sm" variant={variant(primary)} onClick={() => item && onWrite(item)} data-testid="follow-up-case-write">
              <MessageCircle /> {t("book.case.write")}
            </Button>
          ),
        };
      case "logCall":
        return { id: move.id, icon: <Phone />, why, control: callMenu };
      case "reply":
        return {
          id: move.id,
          icon: <Reply />,
          why,
          /* La respuesta a un mensaje va al modal (lista + lo que dijo); la de una llamada, a su menú. */
          control: (primary) =>
            replyChannel === "call" ? (
              callMenu(primary)
            ) : (
              <Button size="sm" variant={variant(primary)} onClick={() => setReplying(true)} disabled={actions.busy} data-testid="follow-up-case-log-whatsapp">
                <Reply /> {t("book.res.action.reply")}
              </Button>
            ),
        };
      case "book":
        return {
          id: move.id,
          icon: <CalendarPlus />,
          why,
          control: (primary) => (
            <Button size="sm" variant={variant(primary)} onClick={() => navigate(`/calendario?cliente=${clientId}`)}>
              <CalendarPlus /> {t("book.fu.action.book")}
            </Button>
          ),
        };
      case "pause":
        return {
          id: move.id,
          icon: <PauseCircle />,
          why,
          control: (primary) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant={variant(primary)} disabled={actions.busy}>
                  <PauseCircle /> {t("book.case.move.pause")}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => actions.pause([target], PAUSE_DAYS.week)}>{t("book.fu.pause.week")}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => actions.pause([target], PAUSE_DAYS.month)}>{t("book.fu.pause.month")}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ),
        };
      case "resume":
        return {
          id: move.id,
          icon: <Play />,
          why,
          control: (primary) => (
            <Button size="sm" variant={variant(primary)} onClick={() => actions.resume([target])} disabled={actions.busy}>
              {t("book.fu.pause.resume")}
            </Button>
          ),
        };
      case "discard":
        return {
          id: move.id,
          icon: <Trash2 />,
          why,
          control: () => (
            <Button size="sm" variant="destructive" onClick={() => actions.discard([target])} disabled={actions.busy}>
              <Trash2 /> {t("book.fu.action.discard")}
            </Button>
          ),
        };
      case "reopen":
        return {
          id: move.id,
          icon: <RotateCcw />,
          why,
          control: (primary) => (
            <Button size="sm" variant={variant(primary)} onClick={() => actions.reopen(target)} disabled={actions.busy}>
              {t("book.case.reopen")}
            </Button>
          ),
        };
      case "profile":
        return {
          id: move.id,
          icon: <UserRound />,
          why,
          control: (primary) => (
            <Button size="sm" variant={variant(primary)} onClick={() => navigate(`/clientes/${clientId}`)}>
              {t("book.case.openProfile")}
            </Button>
          ),
        };
    }
  });

  return (
    <>
      <CaseMoves moves={views} />
      <FollowUpReplyDialog target={replying ? { name } : null} onClose={() => setReplying(false)} onSubmit={(outcome, note) => actions.log([target], outcome, "whatsapp", note || undefined)} />
    </>
  );
}

/** «Más acciones», en la cabecera: la ficha y descartar, cuando no están ya entre las sugeridas. */
function CaseMenu({ clientId, name, mode, moves }: { clientId: string; name: string; mode: CaseMode; moves: readonly Move[] }) {
  const t = useAppT();
  const navigate = useNavigate();
  const actions = useFollowUpActions();
  const has = (id: Move["id"]) => moves.some((move) => move.id === id);
  const canDiscard = !has("discard") && (mode === "todo" || mode === "paused" || mode === "waiting" || mode === "notReturned");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={t("book.case.more")} data-testid="follow-up-case-more">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {!has("profile") && <DropdownMenuItem onSelect={() => navigate(`/clientes/${clientId}`)}>{t("book.case.openProfile")}</DropdownMenuItem>}
        {canDiscard && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive" onSelect={() => actions.discard([{ clientId, name }])}>
              {t("book.fu.action.discard")}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
