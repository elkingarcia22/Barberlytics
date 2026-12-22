import * as React from "react";
import { AccessibilityInfo, AppState } from "react-native";

import { createVoiceSession, type VoiceSessionConfig, type VoiceSessionState } from "@/lib/chat/voiceSession";

export type VoiceControls = VoiceSessionState & { toggleMic: () => void; submit: (text: string) => void };

/**
 * Una sesión de voz en el teléfono, mientras la pantalla está abierta. Al salir de la app pasa a pausa
 * y no retoma sola; con VoiceOver o TalkBack, tampoco tras cada respuesta.
 */
export function useVoiceSession({ engine, lang, ask }: Pick<VoiceSessionConfig, "engine" | "lang" | "ask">): VoiceControls {
  const [screenReader] = React.useState(() => ({ on: false }));
  const [session] = React.useState(() => createVoiceSession({ engine, lang, ask, conversation: true, autoResume: () => !screenReader.on }));
  const state = React.useSyncExternalStore(session.subscribe, session.getState, session.getState);

  React.useEffect(() => session.configure({ lang, ask }), [session, lang, ask]);
  React.useEffect(() => {
    const update = (on: boolean) => Object.assign(screenReader, { on });
    Promise.resolve(AccessibilityInfo.isScreenReaderEnabled())
      .then((on) => update(Boolean(on)))
      .catch(() => undefined);
    const reader = AccessibilityInfo.addEventListener("screenReaderChanged", update);
    const app = AppState.addEventListener("change", (next) => {
      const { status } = session.getState();
      if (next === "background" && (status === "listening" || status === "speaking" || status === "thinking")) session.pause();
    });
    return () => {
      reader?.remove?.();
      app.remove();
    };
  }, [session, screenReader]);
  React.useEffect(() => {
    session.start();
    return session.stop;
  }, [session]);

  return { ...state, toggleMic: session.toggleMic, submit: session.submit };
}
