import { router, usePathname, type Href } from "expo-router";
import * as React from "react";

import { createDemoBackend } from "@/lib/chat/demoBackend";
import type { ChatAction } from "@/lib/chat/types";
import { useSession } from "~/session/SessionProvider";
import { ChatProvider, chatStorageKey, createDeviceChatStore } from "~/vaho/chat";

import { originOf, screenContext } from "./screenIdeas";

/**
 * El agente de la app: el almacén de quien entró y quien contesta. Hoy responde la demo de la web; cuando haya
 * servidor, aquí se cambia el `backend` y quien aplica los cambios. Hasta entonces, quien entra no ve a Clipper (`clipperAccess.ts`).
 */
const backend = createDemoBackend();

const DEMO_DELAY_MS = 700;
const applyInDemo = async (_action: ChatAction, op: "apply" | "undo"): Promise<Partial<ChatAction>> => {
  await new Promise((resolve) => setTimeout(resolve, DEMO_DELAY_MS));
  return op === "apply" ? { status: "applied", undo: {} } : { status: "undone" };
};

/** «Ver» lleva a esa parte de la app; el hilo se queda en su pestaña. */
const leaveTo = (href: string) => router.navigate(href as Href);

/** La última pantalla de una pestaña que se miró: el chat se abre sabiendo de dónde se viene. */
function useScreenContext() {
  const here = originOf(usePathname());
  const [origin, setOrigin] = React.useState(here);
  if (here && here !== origin) setOrigin(here);
  return React.useMemo(() => screenContext(origin), [origin]);
}

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const { user, sessionKey } = useSession();
  const { from, ideas } = useScreenContext();
  const signedIn = sessionKey.startsWith("in:");
  // Al salir se borra lo guardado: quien vuelve a entrar empieza con otro almacén, no con el de memoria.
  const store = React.useMemo(() => createDeviceChatStore(chatStorageKey(signedIn ? user.id : "demo")), [user.id, signedIn]);
  return (
    <ChatProvider userName={user.name.split(" ")[0]} store={store} backend={backend} ideas={ideas} from={from} onAction={applyInDemo} onNavigate={leaveTo}>
      {children}
    </ChatProvider>
  );
}
