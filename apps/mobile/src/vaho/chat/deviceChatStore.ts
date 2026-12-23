import AsyncStorage from "@react-native-async-storage/async-storage";

import { createChatStore, type ChatStore } from "@/lib/chat/store";

/** Cada quien, las suyas: en el teléfono de la sucursal entra más de una persona. */
export const chatStorageKey = (userId: string) => `vaho-chat-${userId}`;

/**
 * Las conversaciones, guardadas en el teléfono. Lo guardado se lee aparte y se suma al llegar; hasta
 * entonces no se escribe, para no pisarlo. Si no se puede leer, el chat funciona sin recordar.
 */
export function createDeviceChatStore(storageKey = "vaho-chat"): ChatStore {
  let canSave = false;
  const store = createChatStore({
    storageKey,
    persistence: {
      get: () => null,
      set: (key, value) => {
        if (canSave) AsyncStorage.setItem(key, value).catch(() => undefined);
      },
    },
  });
  AsyncStorage.getItem(storageKey)
    .then((raw) => {
      canSave = true;
      store.hydrate(raw);
      // Lo escrito mientras se leía aún no estaba guardado.
      store.setState((state) => state);
    })
    .catch(() => undefined);
  return store;
}
