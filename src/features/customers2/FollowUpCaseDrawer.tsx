import * as React from "react";
import { useNavigate } from "react-router";
import { CalendarPlus } from "@/icons/glyphs/CalendarPlus";
import { History } from "@/icons/glyphs/History";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { PauseCircle } from "@/icons/glyphs/PauseCircle";
import { Phone } from "@/icons/glyphs/Phone";
import { Play } from "@/icons/glyphs/Play";
import { Reply } from "@/icons/glyphs/Reply";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { UserRound } from "@/icons/glyphs/UserRound";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { ActionFooter } from "@/components/blocks";
import { DrawerSection, DrawerShell } from "@/components/overlays";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { CustomerAvatar } from "@/features/customers/customersShared";
import { inFollowUpScope } from "@/features/customers/engine";
import { REASON_KEYS } from "./bookModel";
import { CALL_OUTCOMES, CALL_WHY_KEYS, OUTCOME_KEYS, PAUSE_DAYS, callWhyOf } from "./followUpModel";
import { STATUS_KEYS, caseModeOf, type CaseMode } from "./followUpResultsModel";
import { caseInsightOf, nextMovesOf, roundsWithContacts, type Move, type MoveWhy } from "./followUpCaseModel";
import { CaseMoves, CaseNow, CaseRounds, CaseWorks } from "./FollowUpCaseSections";
import { CaseComplaint } from "./CaseComplaint";
import { useAccess } from "@/features/access";
import { ClientHoldingsSection, ClientLoyalty } from "./ClientLoyaltySections";
import { useClientLoyaltyInsight } from "./useClientLoyalty";
import { CaseSignals } from "./FollowUpCaseSignals";
import { useDiscardConfirm } from "./useDiscardConfirm";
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
  /** De qué es el caso: de recuperar (Seguimiento) o de un momento (Fidelización), que cuenta lo de Fidelización. */
  scope?: "recovery" | "moments";
}

/**
 * El seguimiento de un cliente (docs/SEGUIMIENTO_REDISENO.md), para verlo y actuar sin salir de la tabla:
 * - **Cómo va**: en qué punto está y el camino contactado → respondió → volvió de este seguimiento.
 * - **Qué hacer**: las acciones que tocan ahora, cada una con su porqué; la primera es la recomendada.
 * - **Antes de escribirle** (`CaseSignals`): un momento de Fidelización abierto (un solo mensaje) o que va a peor sin quejarse.
 * - **Lo que tiene con la barbería**: saldo, paquetes, cupones y membresía; el mejor motivo para volver.
 * - **Lo que le funciona**: de sus seguimientos anteriores y de los momentos y campañas, qué lo hizo volver.
 * - **Sus seguimientos**: cada vez que se le buscó, cómo y qué pasó, con lo que se habló.
 * En un momento (Fidelización › Momentos) las dos últimas cambian por lo de Fidelización (`ClientLoyalty`): lo que tiene
 * con la barbería, qué le funciona de los momentos y campañas y cada uno que le llegó.
 */
export function FollowUpCaseDrawer({ clientId, item, latest, canWrite, nameOf, onWrite, onClose, scope = "recovery" }: FollowUpCaseDrawerProps) {
  const t = useAppT();
  const access = useAccess();
  const followUp = useClientFollowUpQuery(clientId ?? "");
  const discarded = Boolean(followUp.data?.case?.discardedAt);
  const mode = caseModeOf({ item, latest, discarded });
  const name = item?.name ?? latest?.name ?? "";
  const reason = item?.reason ?? latest?.reason ?? null;
  const assignee = item?.assignee ?? latest?.assignee ?? null;
  const subtitle = [reason ? t(REASON_KEYS[reason]) : null, assignee ? (nameOf(assignee.barberId) ?? t("book.fu.assignee.desk")) : null].filter(Boolean).join(" · ");

  /* Solo los de su lado: Seguimiento no muestra momentos y un momento no muestra los seguimientos por su ritmo. */
  const rounds = React.useMemo(() => (followUp.data?.rounds ?? []).filter((item) => inFollowUpScope(item.reason, scope)), [followUp.data, scope]);
  const insight = React.useMemo(() => caseInsightOf(rounds), [rounds]);
  // Lo de Fidelización que ayuda a que vuelva: qué gancho le ha servido en momentos y campañas.
  const loyaltyInsight = useClientLoyaltyInsight(scope === "moments" ? "" : (clientId ?? ""));
  const history = React.useMemo(() => roundsWithContacts(rounds, followUp.data?.contacts ?? []), [rounds, followUp.data]);
  /* El seguimiento en curso: el del servidor si ya llegó; si no, el de la fila. */
  const round: FollowUpRound | null = rounds[0] ?? latest;
  const lastNote = followUp.data?.contacts.find((contact) => contact.note)?.note ?? null;
  const lead = useCaseLead(mode, item, latest, canWrite);
  const moves = nextMovesOf({ mode, item, latest: round, insight, canWrite });
  const { specs, dialogs } = useMoveSpecs({ clientId: clientId ?? "", name, mode, item, moves, lastNote, replyChannel: round?.channel === "call" ? "call" : "whatsapp", onWrite });

  return (
    <DrawerShell
      open={clientId !== null}
      onOpenChange={(open) => !open && onClose()}
      size="lg"
      compactAs="page"
      title={name}
      description={subtitle}
      leading={<CustomerAvatar name={name} avatarUrl={item?.avatarUrl ?? latest?.avatarUrl ?? null} />}
      actions={clientId ? <CaseFooter specs={specs} /> : null}
    >
      <div className="flex flex-col gap-card" data-testid="follow-up-case" data-mode={mode}>
        {/* Con una queja sin resolver, lo primero es ella: antes que el estado del seguimiento y que cualquier promoción. */}
        {item?.complaint && <CaseComplaint complaint={item.complaint} canOpen={access.role === "owner" || access.role === "admin"} />}
        {mode !== "none" && <CaseNow mode={mode} title={mode === "paused" ? t("book.fu.paused") : t(MODE_TITLE[mode])} lead={lead} item={item} round={round} />}
        {/* «Abrir ficha» no es un consejo: ya está en el pie. Si es lo único que toca, «Qué hacer» no sale. */}
        <CaseMoves moves={specs.filter((spec) => !spec.extra && spec.id !== "profile")} />
        {dialogs}
        {scope !== "moments" && clientId && !CLOSED_MODES.has(mode) && <CaseSignals clientId={clientId} hasComplaint={Boolean(item?.complaint)} />}
        {scope === "moments" && clientId ? (
          <ClientLoyalty clientId={clientId} />
        ) : followUp.isPending ? (
          /* Sus seguimientos con su título mientras llegan; «Lo que le funciona» solo sale si hay de qué. */
          <DrawerSection icon={History} tone="neutral" title={t("book.case.rounds")} hint={t("book.case.rounds.hint")}>
            <LoadingRegion>
              <SkeletonList rows={3} avatar={false} />
            </LoadingRegion>
          </DrawerSection>
        ) : (
          <>
            {clientId && <ClientHoldingsSection clientId={clientId} />}
            <CaseWorks insight={insight} loyalty={loyaltyInsight} />
            <CaseRounds rounds={history} />
          </>
        )}
      </div>
    </DrawerShell>
  );
}

/** Un caso cerrado (volvió, no volvió o se descartó) ya no se escribe: «Antes de escribirle» no sale. */
const CLOSED_MODES: ReadonlySet<CaseMode> = new Set(["returned", "notReturned", "discarded"]);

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
      if (item.complaint) return t("book.case.next.complaint");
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
      case "complaint":
        return t("book.case.why.complaint", { rating: why.rating });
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

/** Una acción del caso, lista para pintarse como botón (o menú) en el pie y como consejo en «Qué hacer». */
export interface MoveSpec {
  id: string;
  label: string;
  icon: React.ReactNode;
  /** Por qué se sugiere; vacío en las que no son sugerencia (la ficha, descartar). */
  why: string;
  tone?: "danger";
  /** Se hace de un toque… */
  run?: () => void;
  /** …o se elige entre opciones (cómo fue la llamada, cuánto pausar). */
  options?: { id: string; label: string; onSelect: () => void }[];
  testId?: string;
  /** No es una sugerencia: solo va en el pie, en «Más acciones». */
  extra?: boolean;
}

interface MoveSpecsInput {
  clientId: string;
  name: string;
  mode: CaseMode;
  item: QueueItem | null;
  moves: readonly Move[];
  lastNote: string | null;
  replyChannel: "call" | "whatsapp";
  onWrite: (item: QueueItem) => void;
}

/**
 * Las acciones del caso según en qué punto está: las sugeridas, en su orden, y detrás la ficha y descartar. Son las
 * mismas de la columna Acciones de la tabla, más las del momento (anotar la llamada, reanudar, reabrir).
 */
function useMoveSpecs({ clientId, name, mode, item, moves, lastNote, replyChannel, onWrite }: MoveSpecsInput): { specs: MoveSpec[]; dialogs: React.ReactNode } {
  const t = useAppT();
  const navigate = useNavigate();
  const actions = useFollowUpActions();
  const discard = useDiscardConfirm(actions);
  const whyText = useWhyText(item, lastNote);
  const [replying, setReplying] = React.useState(false);
  const target: FollowUpTarget = { clientId, name };
  const callOptions = CALL_OUTCOMES.map((outcome) => ({ id: outcome, label: t(OUTCOME_KEYS[outcome]), onSelect: () => actions.log([target], outcome, "call") }));
  const profile = (): MoveSpec => ({ id: "profile", label: t("book.case.openProfile"), icon: <UserRound />, why: "", run: () => navigate(`/clientes/${clientId}`) });
  const discardSpec = (): MoveSpec => ({ id: "discard", label: t("book.fu.action.discard"), icon: <Trash2 />, why: "", tone: "danger", run: () => discard.ask([target]) });

  const suggested = moves.map((move): MoveSpec => {
    const why = whyText(move.why, move.id);
    switch (move.id) {
      case "write":
        return { id: move.id, label: t("book.case.write"), icon: <MessageCircle />, why, run: () => item && onWrite(item), testId: "follow-up-case-write" };
      case "logCall":
        return { id: move.id, label: t("book.fu.action.call"), icon: <Phone />, why, options: callOptions, testId: "follow-up-case-log-call" };
      case "reply":
        return replyChannel === "call"
          ? { id: move.id, label: t("book.res.action.reply"), icon: <Phone />, why, options: callOptions, testId: "follow-up-case-log-call" }
          : { id: move.id, label: t("book.res.action.reply"), icon: <Reply />, why, run: () => setReplying(true), testId: "follow-up-case-log-whatsapp" };
      case "book":
        return { id: move.id, label: t("book.fu.action.book"), icon: <CalendarPlus />, why, run: () => navigate(`/calendario?cliente=${clientId}`) };
      case "pause":
        return {
          id: move.id,
          label: t("book.case.move.pause"),
          icon: <PauseCircle />,
          why,
          options: [
            { id: "week", label: t("book.fu.pause.week"), onSelect: () => actions.pause([target], PAUSE_DAYS.week) },
            { id: "month", label: t("book.fu.pause.month"), onSelect: () => actions.pause([target], PAUSE_DAYS.month) },
          ],
        };
      case "resume":
        return { id: move.id, label: t("book.fu.pause.resume"), icon: <Play />, why, run: () => actions.resume([target]) };
      case "discard":
        return { ...discardSpec(), why };
      case "reopen":
        return { id: move.id, label: t("book.case.reopen"), icon: <RotateCcw />, why, run: () => actions.reopen(target) };
      case "profile":
        return { ...profile(), why };
    }
  });
  const has = (id: string) => suggested.some((spec) => spec.id === id);
  const canDiscard = mode === "todo" || mode === "paused" || mode === "waiting" || mode === "notReturned";
  const specs = [...suggested, ...(has("profile") ? [] : [{ ...profile(), extra: true }]), ...(canDiscard && !has("discard") ? [{ ...discardSpec(), extra: true }] : [])];
  const dialogs = (
    <>
      <FollowUpReplyDialog target={replying ? { name } : null} onClose={() => setReplying(false)} onSubmit={(outcome, note) => actions.log([target], outcome, "whatsapp", note || undefined)} />
      {discard.dialog}
    </>
  );
  return { specs, dialogs };
}

/** El pie del caso: la recomendada primero, una o dos más y el resto en «Más acciones». Descartar solo se ve como botón si es la recomendación. */
function CaseFooter({ specs }: { specs: readonly MoveSpec[] }) {
  const t = useAppT();
  const { busy } = useFollowUpActions();
  const actions = specs.map(({ run, extra, ...spec }) => ({ ...spec, onSelect: run, menuOnly: extra }));
  return <ActionFooter actions={actions} busy={busy} moreLabel={t("book.case.more")} testId="follow-up-case-footer" />;
}
