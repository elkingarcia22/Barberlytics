import NetInfo, { type NetInfoState } from "@react-native-community/netinfo";
import * as React from "react";

/**
 * Si hay internet. `null` es «todavía no se sabe»: el sistema tarda unos segundos en comprobarlo y
 * mientras tanto no se avisa de nada.
 */
let online: boolean | null = null;
let stop: (() => void) | null = null;
const listeners = new Set<() => void>();

function read({ isConnected, isInternetReachable }: Pick<NetInfoState, "isConnected" | "isInternetReachable">): boolean | null {
  if (isConnected === false) return false;
  if (isConnected === null) return null;
  // Conectado a una red que aún no se ha probado: no es «en línea» ni «sin conexión».
  return isInternetReachable;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  stop ??= NetInfo.addEventListener((state) => {
    const next = read(state);
    if (next === online) return;
    online = next;
    listeners.forEach((notify) => notify());
  });
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    stop?.();
    stop = null;
  };
}

const snapshot = () => online;

export function useOnline(): boolean | null {
  return React.useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** Para decidir fuera de un componente, preguntando en ese momento. Sin saberlo, se intenta. */
export async function isOffline(): Promise<boolean> {
  try {
    return read(await NetInfo.fetch()) === false;
  } catch {
    return false;
  }
}

/** Avisa cada vez que cambia, fuera de un componente. */
export function subscribeOnline(run: (online: boolean | null) => void): () => void {
  return subscribe(() => run(online));
}

/** Avisa cada vez que vuelve la conexión. */
export function onReconnect(run: () => void): () => void {
  let wasOnline = online;
  return subscribe(() => {
    if (online === true && wasOnline !== true) run();
    wasOnline = online;
  });
}

/**
 * Qué pasa con una acción sin conexión. `queue`: espera y se envía al volver (notas, «llegó», «no vino»,
 * comentarios). `block`: no se puede (cobrar, crear o mover una cita): la agenda cambia en otros teléfonos.
 */
export type OfflinePolicy = "queue" | "block";

/** El motivo por el que una acción está bloqueada ahora, o `undefined` si se puede: va bajo el botón. */
export function useOfflineBlock(action: string, policy: OfflinePolicy = "block"): string | undefined {
  const isOnline = useOnline();
  return policy === "block" && isOnline === false ? `Sin conexión. ${action} necesita internet.` : undefined;
}
