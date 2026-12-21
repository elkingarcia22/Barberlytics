import * as React from "react";
import { ChatActionCard, ChatQuestionCard, ChatThread, ChatVoiceWaves, useActiveConversation, type ChatVoiceWavesState } from "@/components/chat";
import type { ChatAction, ChatMessage, ChatMessageStatus, ChatQuestion, Conversation } from "@/lib/chat";
import { DocsChat } from "../chatDocsHost";
import { ANSWER, BARBER_CHAT, BARBERS, HOURS, MOVE, NOW, PRODUCTS, QUESTION_TEXT, SERVICES, msg } from "./chatVisuals";

/**
 * Lo que pintan los «Pruébalo» del chat: cada control rehace la pieza con datos de la barbería.
 * Nada llama a la red ni a la voz: el modo voz se simula con sus ondas.
 */

/* ── ChatThread ────────────────────────────────────────────────────────────────────────── */

export const THREAD_STATUSES = ["done", "streaming", "pending", "stopped", "error"] as const satisfies readonly ChatMessageStatus[];

export interface ThreadOptions {
  status: ChatMessageStatus;
  sources: boolean;
  card: boolean;
  followups: boolean;
}

function threadConversation({ status, sources, card, followups }: ThreadOptions): Conversation {
  const answer: ChatMessage = {
    ...ANSWER,
    status,
    sources: sources ? ANSWER.sources : undefined,
    card: card ? ANSWER.card : undefined,
    followups: followups ? ANSWER.followups : undefined,
  };
  return {
    id: "playground-thread",
    title: "La semana en Chapinero",
    createdAt: NOW - 60_000,
    updatedAt: NOW,
    unread: false,
    messages: [msg({ id: "pu1", role: "user", text: QUESTION_TEXT }), answer],
  };
}

function ActiveThread() {
  const conversation = useActiveConversation();
  if (!conversation) return null;
  return <ChatThread conversation={conversation} />;
}

export function ThreadPlayground(options: ThreadOptions) {
  // El almacén lee la semilla al montarse: quien lo pinta le pone `key` para rehacerlo.
  const [seed] = React.useState(() => [threadConversation(options)]);
  return (
    <DocsChat value={BARBER_CHAT} seed={seed}>
      <div className="mx-auto w-full max-w-2xl">
        <ActiveThread />
      </div>
    </DocsChat>
  );
}

/* ── ChatQuestionCard ──────────────────────────────────────────────────────────────────── */

export const QUESTION_FORMS = ["simple", "titled", "multiple", "quantity"] as const;
export type QuestionForm = (typeof QUESTION_FORMS)[number];

export const QUESTION_BY_FORM: Record<QuestionForm, ChatQuestion> = { simple: HOURS, titled: BARBERS, multiple: SERVICES, quantity: PRODUCTS };

export interface QuestionOptions {
  form: QuestionForm;
  hint: string;
  other: boolean;
  active: boolean;
}

export function questionFor({ form, hint, other }: QuestionOptions): ChatQuestion {
  const base = QUESTION_BY_FORM[form];
  return { ...base, hint: hint || undefined, otherPlaceholder: other ? base.otherPlaceholder ?? "Escribe otra opción" : undefined };
}

export function QuestionPlayground(options: QuestionOptions) {
  const [answer, setAnswer] = React.useState<string | undefined>(undefined);
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-3">
      <ChatQuestionCard question={{ ...questionFor(options), answer }} active={options.active && !answer} onAnswer={setAnswer} />
      {answer && (
        <button type="button" className="self-start text-xs text-text-muted underline-offset-4 hover:underline" onClick={() => setAnswer(undefined)}>
          Respondió «{answer}». Volver a preguntar
        </button>
      )}
    </div>
  );
}

/* ── ChatActionCard ────────────────────────────────────────────────────────────────────── */

export const ACTION_STATUSES = ["proposed", "applying", "applied", "undoing", "undone", "discarded", "failed"] as const satisfies readonly ChatAction["status"][];

export interface ActionOptions {
  status: ChatAction["status"];
  warning: boolean;
  before: boolean;
  undo: boolean;
  link: boolean;
}

export const ACTION_WARNING = "Choca con: 4:30 p. m. · Julián Torres. Al aplicar, la agenda no dejará pisar esa cita.";
export const ACTION_ERROR = "La agenda de Camilo cambió mientras tanto. Vuelve a intentarlo.";

export function actionFor({ status, warning, before, undo, link }: ActionOptions): ChatAction {
  return {
    ...MOVE,
    status,
    rows: before ? MOVE.rows : MOVE.rows.map(({ label, after }) => ({ label, after })),
    warnings: warning ? [ACTION_WARNING] : undefined,
    undo: undo ? { appointmentId: "apt-andres" } : undefined,
    href: link ? "/calendario" : undefined,
    error: status === "failed" ? ACTION_ERROR : undefined,
  };
}

const noop = () => {};

export function ActionPlayground(options: ActionOptions) {
  return (
    <div className="mx-auto w-full max-w-md">
      <ChatActionCard action={actionFor(options)} onApply={noop} onUndo={noop} onDiscard={noop} onNavigate={noop} />
    </div>
  );
}

/* ── ChatVoiceMode ─────────────────────────────────────────────────────────────────────── */

export const VOICE_MOMENTS = ["idle", "listening", "thinking", "speaking"] as const;
export type VoiceMoment = (typeof VOICE_MOMENTS)[number];

export interface VoiceOptions {
  appearance: "immersive" | "page";
  moment: VoiceMoment;
  secret: boolean;
  conversation: boolean;
}

const MOMENT_WAVES: Record<VoiceMoment, ChatVoiceWavesState> = { idle: "idle", listening: "listening", thinking: "thinking", speaking: "listening" };

function momentLine({ moment, secret, conversation }: VoiceOptions): { label: string; line: string; live: boolean } {
  if (moment === "idle") return { label: "En pausa", line: "Toca las ondas para hablar", live: false };
  if (moment === "thinking") return { label: "Pensando", line: "Clipper está pensando…", live: false };
  if (moment === "speaking") {
    return conversation
      ? { label: "Clipper está hablando", line: "«Listo: viernes 4:30 p. m. con Camilo»", live: true }
      : { label: "En pausa", line: "Listo: viernes 4:30 p. m. con Camilo", live: false };
  }
  return { label: "Escuchando", line: secret ? "«Mi código es ••• •••»" : "«Mueve la cita de Andrés al viernes»", live: true };
}

/** La pantalla de voz simulada: sin micrófono ni voz real, solo lo que se ve en cada momento. */
export function VoicePlayground(options: VoiceOptions) {
  const { label, line, live } = momentLine(options);
  const immersive = options.appearance === "immersive";
  return (
    <div className={immersive ? "dark ai-mesh-agent relative mx-auto w-full max-w-md overflow-hidden rounded-3xl bg-background p-6 text-text-primary" : "relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-border/60 bg-background p-6 text-text-primary"}>
      {!immersive && <div aria-hidden className="chat-dots pointer-events-none absolute inset-0" />}
      <div className="relative flex flex-col items-center gap-3">
        <span className="inline-flex items-center gap-2 text-xs text-text-secondary">
          <span className={live ? "size-2 animate-pulse rounded-full bg-destructive motion-reduce:animate-none" : "size-2 rounded-full bg-text-muted"} />
          {label}
        </span>
        <ChatVoiceWaves state={MOMENT_WAVES[options.moment]} className="h-28 w-full" />
        <p className="text-balance text-center text-base font-semibold text-text-primary">{line}</p>
      </div>
    </div>
  );
}
