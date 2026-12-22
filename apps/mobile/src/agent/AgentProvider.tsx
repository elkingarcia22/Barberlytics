import { router, type Href } from "expo-router";
import * as React from "react";

import { createDemoBackend } from "@/lib/chat/demoBackend";
import type { ChatAction } from "@/lib/chat/types";
import { useSession } from "~/session/SessionProvider";
import { ChatProvider, chatStorageKey, createDeviceChatStore, type ChatIdea } from "~/vaho/chat";

/**
 * El agente de la app: el almacén de quien entró y quien contesta. Hoy responde la demo de la web; cuando haya
 * servidor, aquí se cambia el `backend` y quien aplica los cambios.
 */
const backend = createDemoBackend();

const IDEAS: readonly ChatIdea[] = [
  { prompt: "¿Quién no vino esta semana?", detail: "Con lo que se dejó de cobrar" },
  { prompt: "¿Qué huecos quedan el sábado?", detail: "Por barbero y por hora" },
  { prompt: "Prepara un mensaje para quien no vuelve", detail: "Lo revisas antes de enviarlo" },
];

const DEMO_DELAY_MS = 700;
const applyInDemo = async (_action: ChatAction, op: "apply" | "undo"): Promise<Partial<ChatAction>> => {
  await new Promise((resolve) => setTimeout(resolve, DEMO_DELAY_MS));
  return op === "apply" ? { status: "applied", undo: {} } : { status: "undone" };
};

/** «Ver» cierra el chat y abre la parte de la app. */
const leaveTo = (href: string) => {
  router.back();
  router.push(href as Href);
};

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const { user, sessionKey } = useSession();
  const signedIn = sessionKey.startsWith("in:");
  // Al salir se borra lo guardado: quien vuelve a entrar empieza con otro almacén, no con el de memoria.
  const store = React.useMemo(() => createDeviceChatStore(chatStorageKey(signedIn ? user.id : "demo")), [user.id, signedIn]);
  return (
    <ChatProvider userName={user.name.split(" ")[0]} store={store} backend={backend} ideas={IDEAS} onAction={applyInDemo} onNavigate={leaveTo}>
      {children}
    </ChatProvider>
  );
}
