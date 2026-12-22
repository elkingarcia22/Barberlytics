import AsyncStorage from "@react-native-async-storage/async-storage";

import { createDeviceChatStore } from "./deviceChatStore";

const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));
const backend = { reply: () => new Promise<never>(() => undefined) };

describe("deviceChatStore", () => {
  beforeEach(() => AsyncStorage.clear());

  test("lo escrito antes de leer no pisa lo guardado", async () => {
    const first = createDeviceChatStore("prueba");
    await flush();
    first.send("¿Quién no vino?", backend);
    await flush();

    const second = createDeviceChatStore("prueba");
    second.send("¿Y mañana?", backend);
    await flush();
    const titles = second.getState().conversations.map((conversation) => conversation.title);
    expect(titles).toHaveLength(2);
    expect(JSON.stringify(JSON.parse((await AsyncStorage.getItem("prueba"))!))).toContain("¿Quién no vino?");
  });

  test("si no se puede leer, el chat sigue y no escribe encima", async () => {
    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error("sin acceso"));
    (AsyncStorage.setItem as jest.Mock).mockClear();
    const store = createDeviceChatStore("prueba");
    await flush();
    store.send("Hola", backend);
    expect(store.getState().conversations).toHaveLength(1);
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
});
