import * as Speech from "expo-speech";
import { Platform } from "react-native";

import { pickVoice, toSpeech } from "@/lib/chat/spokenText";
import type { Recognizer, RecognizerOptions, SpeakOptions, VoiceEngine } from "@/lib/chat/voiceTypes";

/**
 * El teléfono como motor de la voz: oye con el reconocimiento del sistema (en el propio teléfono si el
 * idioma está instalado) y habla con la voz del sistema, sin red.
 */
type RecognitionPackage = typeof import("expo-speech-recognition");

let loaded: RecognitionPackage | null | undefined;

/** El reconocimiento trae código nativo: en Expo Go no existe y el modo voz lo dice en vez de caerse. */
function recognition(): RecognitionPackage["ExpoSpeechRecognitionModule"] | null {
  if (loaded === undefined) {
    try {
      loaded = require("expo-speech-recognition") as RecognitionPackage;
    } catch {
      loaded = null;
    }
  }
  return loaded?.ExpoSpeechRecognitionModule ?? null;
}

function canListen(): boolean {
  try {
    return recognition()?.isRecognitionAvailable() ?? false;
  } catch {
    return false;
  }
}

type ErrorKind = Parameters<NonNullable<RecognizerOptions["onError"]>>[0];

/** Un silencio o un corte pedido por la app no son fallos. */
const HARMLESS = new Set(["aborted", "no-speech", "speech-timeout"]);
const KIND: Readonly<Record<string, ErrorKind>> = {
  "not-allowed": "denied",
  "service-not-allowed": "denied",
  interrupted: "interrupted",
  "audio-capture": "interrupted",
  network: "unavailable",
};

async function canStayOnDevice(lang: string): Promise<boolean> {
  const module = recognition();
  if (!module?.supportsOnDeviceRecognition()) return false;
  // En iOS lo decide el sistema por idioma; en Android hay que mirar si el idioma está descargado.
  const { installedLocales } = await module.getSupportedLocales({});
  return installedLocales.some((locale) => locale.replace("_", "-").toLowerCase() === lang.toLowerCase());
}

function createRecognizer({ lang, onTranscript, onError, onEnd }: RecognizerOptions): Recognizer | null {
  const module = recognition();
  if (!module) return null;
  let finalText = "";
  let active = false;
  let subscriptions: readonly { remove: () => void }[] = [];
  const release = () => {
    for (const subscription of subscriptions) subscription.remove();
    subscriptions = [];
  };

  const begin = async () => {
    const permission = await module.requestPermissionsAsync();
    if (!active) return;
    if (!permission.granted) {
      active = false;
      onError?.("denied");
      return;
    }
    const onDevice = await canStayOnDevice(lang).catch(() => false);
    if (!active) return;
    release();
    subscriptions = [
      module.addListener("result", (event) => {
        const text = event.results[0]?.transcript ?? "";
        if (event.isFinal) finalText = `${finalText} ${text}`.trim();
        onTranscript(finalText, event.isFinal ? "" : text);
      }),
      module.addListener("error", (event) => {
        if (!HARMLESS.has(event.error)) onError?.(KIND[event.error] ?? "other");
      }),
      module.addListener("end", () => {
        release();
        if (!active) return;
        active = false;
        onEnd?.();
      }),
    ];
    module.start({
      lang,
      interimResults: true,
      continuous: true,
      addsPunctuation: true,
      requiresOnDeviceRecognition: onDevice,
      // Por el altavoz y no por el auricular, y también con el interruptor de silencio: se abrió para hablar.
      iosCategory: { category: "playAndRecord", categoryOptions: ["defaultToSpeaker", "allowBluetooth"], mode: "default" },
    });
  };

  return {
    start() {
      if (active) return;
      active = true;
      begin().catch(() => {
        active = false;
        onError?.("other");
      });
    },
    stop() {
      if (!active) return;
      active = false;
      release();
      module.abort();
    },
  };
}

let voices: Promise<readonly Speech.Voice[]> | undefined;
const loadVoices = () => (voices ??= Speech.getAvailableVoicesAsync().catch(() => []));

/** Android corta los textos largos: se dicen por partes, sin partir una frase. */
function chunksOf(text: string): string[] {
  const max = Math.min(Speech.maxSpeechInputLength || Number.POSITIVE_INFINITY, 3500);
  const chunks: string[] = [];
  for (const sentence of text.split(/(?<=[.!?…])\s+/)) {
    const last = chunks.at(-1);
    if (last !== undefined && last.length + sentence.length < max) chunks[chunks.length - 1] = `${last} ${sentence}`;
    else chunks.push(sentence.slice(0, max));
  }
  return chunks;
}

function speak(text: string, lang: string, onEnd?: () => void, { gender = "male", onWord }: SpeakOptions = {}): () => void {
  let stopped = false;
  const finish = () => {
    if (stopped) return;
    stopped = true;
    onEnd?.();
  };
  const say = async () => {
    const available = await loadVoices();
    if (stopped) return;
    const chosen = pickVoice(available.map((voice) => ({ name: voice.name, lang: voice.language })), lang, gender);
    const voice = available.find((item) => item.name === chosen?.name && item.language === chosen?.lang)?.identifier;
    const chunks = chunksOf(toSpeech(text));
    chunks.forEach((chunk, index) =>
      Speech.speak(chunk, {
        language: lang,
        voice: Platform.OS === "web" ? undefined : voice,
        onBoundary: () => {
          if (!stopped) onWord?.();
        },
        onDone: index === chunks.length - 1 ? finish : undefined,
        onError: finish,
      }),
    );
  };
  void Speech.stop().then(say).catch(finish);
  return () => {
    stopped = true;
    void Speech.stop().catch(() => undefined);
  };
}

export const deviceVoice: VoiceEngine = { canListen, createRecognizer, speak };
