import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import { toSpeech } from "@/lib/chat/spokenText";
import type { ChatFeedbackPayload } from "@/lib/chat/actions";
import type { ChatAction, ChatMessage } from "@/lib/chat/types";
import { ClipperOrb } from "~/vaho/ai";
import { Alert, toast } from "~/vaho/feedback";
import { useActionSheet } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { ChatActionCard } from "./ChatActionCard";
import { ChatCardView } from "./ChatCardView";
import { ChatMarkdown } from "./ChatMarkdown";
import { ChatQuestionCard } from "./ChatQuestionCard";
import { copyMessage } from "./copyMessage";
import { IconAction } from "./IconAction";
import { useReadAloud } from "./useReadAloud";
import { useStreamedText } from "./useStreamedText";

export interface ChatAgentMessageProps {
  message: ChatMessage;
  isLast: boolean;
  onFinish: () => void;
  /** Lo que se ha visto mientras se escribe: es lo que queda si se detiene. */
  onShown: (text: string) => void;
  onRegenerate: () => void;
  onAnswer: (answer: string) => void;
  onFeedback: (value: "up" | "down" | undefined, detail?: ChatFeedbackPayload) => void;
  onNavigate?: (href: string) => void;
  onAction?: (action: ChatAction, op: "apply" | "undo") => void;
  onDiscardAction?: (actionId: string) => void;
}

const COPIED_MS = 1500;
const REASONS = ["Es incorrecto", "Le falta información", "No es lo que pedí", "El tono no encaja", "Otro motivo"] as const;

/** «Razonando…», con los segundos cuando tarda. */
function Thinking({ since }: { since: number }) {
  const [seconds, setSeconds] = React.useState(0);
  React.useEffect(() => {
    const timer = setInterval(() => setSeconds(Math.max(0, Math.floor((Date.now() - since) / 1000))), 1000);
    return () => clearInterval(timer);
  }, [since]);
  return (
    <View accessible accessibilityLabel="Clipper está razonando" accessibilityLiveRegion="polite" className="min-h-8 flex-row items-center gap-2.5">
      <ClipperOrb size={22} state="thinking" live />
      <Text size="sm" weight="medium" tone="secondary">
        Razonando…
      </Text>
      {seconds > 0 ? (
        <Text size="sm" tone="muted" tabular>
          {`${seconds} s`}
        </Text>
      ) : null}
    </View>
  );
}

function Actions({ message, isLast, onRegenerate, onFeedback }: Pick<ChatAgentMessageProps, "message" | "isLast" | "onRegenerate" | "onFeedback">) {
  const [copied, setCopied] = React.useState(false);
  const { reading, toggle } = useReadAloud();
  const { show } = useActionSheet();
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const notUseful = () => {
    if (message.feedback === "down") return onFeedback(undefined);
    onFeedback("down");
    show({
      title: "¿Qué falló?",
      cancelLabel: "Ahora no",
      options: REASONS.map((reason) => ({
        label: reason,
        onPress: () => {
          onFeedback("down", { reasons: [reason], comment: "", share: false });
          toast.success("Gracias por el comentario");
        },
      })),
    });
  };
  return (
    <View className="-ml-2 flex-row gap-1.5">
      <IconAction name={copied ? "check" : "copy"} label={copied ? "Copiado" : "Copiar"} onPress={() => void copyMessage(message.text).then(setCopied)} />
      <IconAction name={reading ? "stop" : "volume"} label={reading ? "Dejar de leer" : "Leer en voz alta"} pressed={reading} onPress={() => toggle(message.text)} />
      <IconAction name="thumbsUp" label="Útil" pressed={message.feedback === "up"} onPress={() => onFeedback(message.feedback === "up" ? undefined : "up")} />
      <IconAction name="thumbsDown" label="No útil" pressed={message.feedback === "down"} onPress={notUseful} />
      {isLast ? <IconAction name="refresh" label="Responder de nuevo" onPress={onRegenerate} /> : null}
    </View>
  );
}

/** Una respuesta de Clipper: se escribe sola, dice de dónde sale y trae lo que haga falta para seguir. */
export function ChatAgentMessage({ message, isLast, onFinish, onShown, onRegenerate, onAnswer, onFeedback, onNavigate, onAction, onDiscardAction }: ChatAgentMessageProps) {
  const { status } = message;
  const { shown } = useStreamedText(message.text, status === "streaming", onFinish);
  const settled = status === "done" || status === "stopped";
  React.useEffect(() => {
    if (status === "streaming") onShown(shown);
  }, [status, shown, onShown]);

  // La respuesta se dice entera, una vez, cuando termina; nunca palabra a palabra.
  const announced = React.useRef(settled);
  React.useEffect(() => {
    if (announced.current || !settled) return;
    announced.current = true;
    AccessibilityInfo.announceForAccessibility(status === "stopped" ? "Respuesta detenida" : `Clipper: ${toSpeech(message.text)}`);
  }, [settled, status, message.text]);

  if (status === "pending") return <Thinking since={message.createdAt} />;
  if (status === "error") {
    return (
      <Alert
        tone="negative"
        title="No pude responder"
        action={
          isLast ? (
            <Button size="sm" variant="outline" onPress={onRegenerate}>
              Intentar de nuevo
            </Button>
          ) : undefined
        }
      >
        Revisa tu conexión y vuelve a intentarlo.
      </Alert>
    );
  }
  const { card, link, sources, question } = message;
  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2">
        <ClipperOrb size={20} live={status === "streaming"} />
        <Text size="sm" weight="semibold" tone="secondary">
          Clipper
        </Text>
      </View>
      {shown ? <ChatMarkdown text={shown} onNavigate={onNavigate} /> : null}
      {status === "stopped" ? (
        <Text size="sm" tone="muted">
          Respuesta detenida
        </Text>
      ) : null}
      {settled ? (
        <>
          {card ? <ChatCardView card={card} /> : null}
          {message.actions?.map((action) => (
            <ChatActionCard
              key={action.id}
              action={action}
              onApply={onAction ? () => onAction(action, "apply") : undefined}
              onUndo={onAction ? () => onAction(action, "undo") : undefined}
              onDiscard={onDiscardAction ? () => onDiscardAction(action.id) : undefined}
              onNavigate={onNavigate}
            />
          ))}
          {question ? <ChatQuestionCard question={question} active={isLast} onAnswer={onAnswer} /> : null}
          {link ? (
            <View className="flex-row">
              <Button size="sm" variant="outline" onPress={() => onNavigate?.(link.href)}>
                {link.label}
              </Button>
            </View>
          ) : null}
          {sources?.length ? (
            <View accessible accessibilityLabel={`Fuentes: ${sources.map((source) => [source.label, source.detail].filter(Boolean).join(", ")).join(". ")}`} className="gap-0.5">
              <Text size="xs" weight="semibold" tone="muted">
                Fuentes
              </Text>
              {sources.map((source) => (
                <Text key={source.label} size="xs" tone="muted">
                  {[source.label, source.detail].filter(Boolean).join(" — ")}
                </Text>
              ))}
            </View>
          ) : null}
          {message.text ? <Actions message={message} isLast={isLast} onRegenerate={onRegenerate} onFeedback={onFeedback} /> : null}
        </>
      ) : null}
    </View>
  );
}
