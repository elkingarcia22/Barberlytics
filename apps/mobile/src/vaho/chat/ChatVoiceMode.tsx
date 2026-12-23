import * as React from "react";
import { Linking, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { VoiceSessionState } from "@/lib/chat/voiceSession";
import type { VoiceWavesState } from "@/components/chat/waveMath";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { askInChat, useChat } from "./chatContext";
import { ChatCardView } from "./ChatCardView";
import { ChatMarkdown } from "./ChatMarkdown";
import { ChatVoiceWaves } from "./ChatVoiceWaves";
import { useVoiceSession } from "./useVoiceSession";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";

/**
 * ChatVoiceMode: hablar con Clipper a pantalla completa (ola H). Una pausa basta para que conteste; lo
 * hablado queda escrito en la conversación. Si no se puede oír, siempre queda «Escribir».
 */
export interface ChatVoiceModeProps {
  onClose: () => void;
  /** Vuelve al chat con lo dicho en la caja. */
  onWrite: (text: string) => void;
}

const TALK = 72;

function copyFor({ status, problem, reply }: VoiceSessionState): { title: string; hint: string } {
  if (status === "denied") return { title: "Clipper no puede oírte", hint: "Dale permiso al micrófono y al reconocimiento de voz en Ajustes, o escribe tu pregunta." };
  if (status === "unsupported") return { title: "Este teléfono no puede escuchar", hint: "Puedes escribir tu pregunta." };
  if (status === "thinking") return { title: "Un momento…", hint: "Estoy preparando la respuesta." };
  if (status === "speaking") return { title: "Clipper responde", hint: "Toca el micrófono para interrumpir." };
  if (status === "listening") return { title: reply ? "Te escucho" : "Di lo que necesitas", hint: "Haz una pausa y te contesto." };
  if (problem === "interrupted") return { title: "Lo dejamos en pausa", hint: "Otra app usó el micrófono. Toca el micrófono para seguir." };
  if (problem === "unavailable") return { title: "Sin conexión para escucharte", hint: "Revisa tu conexión y toca el micrófono, o escribe tu pregunta." };
  if (status === "answered") return { title: "Tu turno", hint: "Toca el micrófono para hablar." };
  return { title: "Micrófono en pausa", hint: "Toca el micrófono para seguir." };
}

function SideButton({ icon, label, disabled, onPress }: { icon: "edit" | "send"; label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <View className="w-24 items-center gap-1.5">
      <VahoPressable role="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} className="size-11 items-center justify-center rounded-full border border-border bg-surface" pressedClassName="active:bg-muted">
        <ThemaIcon name={icon} size="sm" />
      </VahoPressable>
      <Text size="xs" tone="secondary" aria-hidden importantForAccessibility="no">
        {label}
      </Text>
    </View>
  );
}

const WAVES: Partial<Record<VoiceSessionState["status"], VoiceWavesState>> = { listening: "listening", speaking: "listening", thinking: "thinking" };

export function ChatVoiceMode({ onClose, onWrite }: ChatVoiceModeProps) {
  const { store, backend, lang, voice } = useChat();
  const insets = useSafeAreaInsets();
  const ask = React.useCallback((text: string) => askInChat(store, backend, text), [store, backend]);
  const session = useVoiceSession({ engine: voice, lang, ask });
  const { status, transcript, interim, reply } = session;
  const said = [transcript, interim].filter(Boolean).join(" ").trim();
  const listening = status === "listening";
  const blocked = status === "denied" || status === "unsupported";
  const { title, hint } = copyFor(session);
  const showReply = reply && (status === "speaking" || status === "answered" || (listening && !said) || (status === "paused" && !said));

  const talkLabel = listening ? "Pausar" : status === "speaking" ? "Interrumpir y hablar" : "Hablar";
  return (
    <View style={{ paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 16) }} className="flex-1 bg-background">
      <View className="min-h-11 flex-row items-center justify-between px-2">
        <VahoPressable role="button" accessibilityLabel="Volver al chat" onPress={onClose} className="size-11 items-center justify-center rounded-full" pressedClassName="active:bg-muted">
          <ThemaIcon name="chevronDown" size="sm" />
        </VahoPressable>
        <View accessible accessibilityLiveRegion="polite" className="mr-2 flex-row items-center gap-2 rounded-full border border-border/60 px-3 py-1">
          <View className={cn("size-2 rounded-full", listening ? "bg-destructive" : "bg-text-muted")} key={listening ? "on" : "off"} />
          <Text size="xs" tone="secondary">
            {listening ? "Micrófono activo" : "Micrófono apagado"}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", width: "100%", maxWidth: 720, alignSelf: "center", paddingHorizontal: SCREEN_MARGIN, paddingVertical: 24, gap: 28 }}>
        {/* Tocarlas pausa o retoma, como el botón grande: por eso no se anuncian aparte. */}
        <VahoPressable aria-hidden focusable={false} accessible={false} importantForAccessibility="no-hide-descendants" disabled={blocked || status === "thinking"} onPress={session.toggleMic}>
          <ChatVoiceWaves state={WAVES[status] ?? "idle"} pulse={said} />
        </VahoPressable>
        <View accessible accessibilityLiveRegion="polite" className="gap-2">
          <Heading level={2} className="text-center">
            {said && !showReply ? `«${said}»` : title}
          </Heading>
          <Text tone="secondary" className="text-center">
            {hint}
          </Text>
        </View>
        {showReply ? (
          <View className="gap-4">
            <ChatMarkdown text={reply.text} />
            {reply.card ? <ChatCardView card={reply.card} /> : null}
            {reply.question || reply.followups?.length ? (
              <View className="flex-row flex-wrap gap-2">
                {(reply.question?.options ?? reply.followups ?? []).map((option) => (
                  <Button key={option} size="sm" variant="outline" className="rounded-full" onPress={() => session.submit(option)}>
                    {option}
                  </Button>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {blocked ? (
        <View className="w-full max-w-[720px] gap-2 self-center px-page pt-3">
          {status === "denied" && Platform.OS !== "web" ? (
            <Button fullWidth onPress={() => void Linking.openSettings()}>
              Abrir Ajustes
            </Button>
          ) : null}
          <Button fullWidth variant={status === "denied" && Platform.OS !== "web" ? "outline" : "default"} onPress={() => onWrite(said)}>
            Escribir
          </Button>
        </View>
      ) : (
        <View className="flex-row items-start justify-center gap-4 px-page pt-3">
          <SideButton icon="edit" label="Escribir" onPress={() => onWrite(listening || status === "paused" ? said : "")} />
          <VahoPressable
            key={listening ? "pause" : "talk"}
            role="button"
            accessibilityLabel={talkLabel}
            disabled={status === "thinking"}
            onPress={() => {
              haptic("tap");
              session.toggleMic();
            }}
            style={{ width: TALK, height: TALK }}
            className={cn("items-center justify-center rounded-full", listening ? "border border-border bg-surface" : "bg-primary")}
            pressedClassName="active:opacity-80"
          >
            <ThemaIcon name={listening ? "pause" : "mic"} size="lg" tone={listening ? "default" : "inverse"} />
          </VahoPressable>
          <SideButton icon="send" label="Enviar" disabled={!said || !(listening || status === "paused")} onPress={() => session.submit(said)} />
        </View>
      )}
    </View>
  );
}
