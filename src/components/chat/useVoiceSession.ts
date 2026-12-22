import * as React from "react";
import { browserVoice, createVoiceSession, type VoiceSessionConfig, type VoiceStatus } from "@/lib/chat";

export type { VoiceStatus };

export interface VoiceSessionOptions extends Omit<VoiceSessionConfig, "engine" | "autoResume"> {
  open: boolean;
}

/**
 * Una sesión de voz en el navegador. Los turnos (escuchar, esperar la pausa, contestar y volver a
 * escuchar) viven en `createVoiceSession`, que comparte la app; aquí solo se ata al ciclo de React.
 */
export function useVoiceSession({ open, ...config }: VoiceSessionOptions) {
  const { lang, ask, silenceMs, conversation } = config;
  // Nace escuchando: la sesión se monta al abrir el modo voz y se desmonta al cerrarlo.
  const [session] = React.useState(() => createVoiceSession({ ...config, engine: browserVoice }));
  const state = React.useSyncExternalStore(session.subscribe, session.getState, session.getState);
  React.useEffect(() => session.configure({ lang, ask, silenceMs, conversation }), [session, lang, ask, silenceMs, conversation]);
  React.useEffect(() => {
    if (!open) return;
    session.start();
    return session.stop;
  }, [open, session, lang]);
  const { toggleMic, pause, listen, reset, submit } = session;
  return { ...state, toggleMic, pause, listen, reset, submit };
}
