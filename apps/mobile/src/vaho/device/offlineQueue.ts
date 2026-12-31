import AsyncStorage from "@react-native-async-storage/async-storage";
import * as React from "react";

import { isOffline, onReconnect } from "./network";

/**
 * La cola de lo que puede esperar sin conexión: se guarda en el teléfono, en orden, y se envía al volver.
 * Cada cosa lleva un `id` propio: si el envío llegó pero la respuesta no, el servidor puede reconocer la
 * repetición. Solo entra lo que se puede escribir en JSON. Sin `send` todavía no hay a dónde enviar: todo espera.
 */
export interface QueuedItem<T> {
  id: string;
  /** Cuándo se hizo, en ISO: el servidor necesita la hora real, no la del envío. */
  at: string;
  value: T;
}

export interface OfflineQueue<T> {
  /** Envía ya o deja en espera. Devuelve qué pasó, para decirlo. Si el servidor lo rechaza, falla. */
  submit: (value: T) => Promise<"sent" | "queued">;
  /** Envía lo que espera, de lo más viejo a lo más nuevo, y se detiene en el primer fallo. */
  flush: () => Promise<void>;
  /** Lee lo guardado y se engancha a la vuelta de la conexión. Una vez, al arrancar. */
  start: () => () => void;
  /** Cuántas esperan, para `useSyncExternalStore`: así quien elige la cola al pintar también puede leerla. */
  pending: { subscribe: (listener: () => void) => () => void; count: () => number };
  usePending: () => number;
}

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function createOfflineQueue<T>(name: string, send: ((item: QueuedItem<T>) => Promise<void>) | null): OfflineQueue<T> {
  const key = `vaho.queue.${name}`;
  let items: readonly QueuedItem<T>[] = [];
  let loading: Promise<void> | null = null;
  let flushing: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  const load = () =>
    (loading ??= AsyncStorage.getItem(key).then(
      (raw) => {
        const saved = raw ? (JSON.parse(raw) as QueuedItem<T>[]) : [];
        // Lo que se añadió mientras se leía va detrás de lo guardado.
        items = [...saved, ...items];
        listeners.forEach((notify) => notify());
      },
      () => undefined,
    ));

  const replace = async (next: readonly QueuedItem<T>[]) => {
    items = next;
    listeners.forEach((notify) => notify());
    await AsyncStorage.setItem(key, JSON.stringify(next));
  };

  const drain = async () => {
    await load();
    while (send && items.length > 0 && !(await isOffline())) {
      const [first] = items;
      try {
        await send(first);
      } catch {
        return; // Se queda en la cola: se vuelve a intentar con la próxima conexión.
      }
      await replace(items.filter((item) => item.id !== first.id));
    }
  };

  const flush = () => (flushing ??= drain().finally(() => (flushing = null)));

  const pending: OfflineQueue<T>["pending"] = {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    count: () => items.length,
  };

  return {
    pending,
    async submit(value) {
      await load();
      const item: QueuedItem<T> = { id: newId(), at: new Date().toISOString(), value };
      if (!send || (await isOffline())) {
        try {
          await replace([...items, item]);
        } catch (failure) {
          // No quedó escrito: tampoco cuenta como guardado, y al reintentar no sale dos veces.
          items = items.filter(({ id }) => id !== item.id);
          listeners.forEach((notify) => notify());
          throw failure;
        }
        return "queued";
      }
      await send(item);
      return "sent";
    },
    flush,
    start() {
      void flush();
      return onReconnect(() => void flush());
    },
    usePending() {
      return React.useSyncExternalStore(pending.subscribe, pending.count, pending.count);
    },
  };
}
