import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { usePreventRemove } from "expo-router";

import { createChatStore } from "@/lib/chat/store";
import type { ChatBackend, ChatReply } from "@/lib/chat/types";
import type { RecognizerOptions, VoiceEngine } from "@/lib/chat/voiceTypes";
import { renderVaho } from "~/test/render";

import { askInChat, ChatProvider } from "./chatContext";
import { ChatScreen } from "./ChatScreen";
import { ChatVoiceMode } from "./ChatVoiceMode";

const REPLY: ChatReply = { text: "**4 clientes** no vinieron.", followups: ["Ver quiénes fueron"] };
const silent: VoiceEngine = { canListen: () => false, createRecognizer: () => null, speak: () => () => undefined };

async function open(reply: ChatBackend["reply"], props: Partial<React.ComponentProps<typeof ChatScreen>> = {}) {
  const store = createChatStore({ persistence: null });
  await renderVaho(
    <ChatProvider store={store} backend={{ reply }} userName="Camilo" ideas={[{ prompt: "¿Quién no vino?" }]} voice={silent}>
      <ChatScreen now={new Date(2026, 11, 16, 10)} {...props} />
    </ChatProvider>,
  );
  return store;
}

describe("ChatScreen", () => {
  test("saluda, pregunta con una idea y contesta con sugerencias para seguir", async () => {
    const reply = jest.fn(async () => REPLY);
    await open(reply);
    expect(screen.getByText("Buenos días, Camilo")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("¿Quién no vino?"));
    expect(screen.getByLabelText("Tú: ¿Quién no vino?")).toBeTruthy();
    await waitFor(() => expect(screen.getByText("Ver quiénes fueron")).toBeTruthy(), { timeout: 3000 });
    expect(screen.getByLabelText("Copiar")).toBeTruthy();
  });

  test("si falla, se puede reintentar", async () => {
    const reply = jest.fn<Promise<ChatReply>, []>().mockRejectedValueOnce(new Error("red")).mockResolvedValue(REPLY);
    await open(reply);
    await fireEvent.press(screen.getByLabelText("¿Quién no vino?"));
    await waitFor(() => expect(screen.getByText("Intentar de nuevo")).toBeTruthy());
    await fireEvent.press(screen.getByText("Intentar de nuevo"));
    await waitFor(() => expect(screen.getByLabelText("Copiar")).toBeTruthy(), { timeout: 3000 });
  });

  test("el botón cambia: hablar, enviar y detener", async () => {
    const onVoice = jest.fn();
    const store = await open(() => new Promise(() => undefined), { onVoice });
    await fireEvent.press(screen.getByLabelText("Hablar con Clipper"));
    expect(onVoice).toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText("Pregunta a Clipper"), "Hola");
    await fireEvent.press(screen.getByLabelText("Enviar"));
    await fireEvent.press(screen.getByLabelText("Detener"));
    expect(store.getState().conversations[0].messages.at(-1)?.status).toBe("stopped");
  });

  test("sin conexión se escribe, pero no se envía; lo escrito protege la salida", async () => {
    const store = await open(async () => REPLY, { offline: true });
    await fireEvent.changeText(screen.getByLabelText("Pregunta a Clipper"), "Hola");
    await fireEvent.press(screen.getByLabelText("Enviar"));
    expect(store.getState().conversations).toHaveLength(0);
    expect(screen.getByText(/Sin conexión/)).toBeTruthy();
    expect(jest.mocked(usePreventRemove)).toHaveBeenLastCalledWith(true, expect.any(Function));
  });
});

describe("askInChat", () => {
  test("lo hablado queda en el hilo, también cuando falla", async () => {
    const store = createChatStore({ persistence: null });
    await expect(askInChat(store, { reply: async () => REPLY }, "¿Quién no vino?")).resolves.toMatchObject({ text: REPLY.text });
    expect(store.getState().conversations[0].messages.map((message) => message.status)).toEqual(["done", "done"]);
    await expect(askInChat(store, { reply: () => Promise.reject(new Error("red")) }, "¿Y ayer?")).rejects.toThrow();
  });
});

describe("ChatVoiceMode", () => {
  const show = async (voice: VoiceEngine) => {
    const onWrite = jest.fn();
    await renderVaho(
      <ChatProvider store={createChatStore({ persistence: null })} backend={{ reply: async () => REPLY }} voice={voice}>
        <ChatVoiceMode onClose={jest.fn()} onWrite={onWrite} />
      </ChatProvider>,
    );
    return onWrite;
  };

  test("«Escribir» se lleva lo dicho a la caja", async () => {
    let options!: RecognizerOptions;
    const onWrite = await show({
      ...silent,
      canListen: () => true,
      createRecognizer: (given) => {
        options = given;
        return { start: () => undefined, stop: () => undefined };
      },
    });
    await act(async () => options.onTranscript("", "Quién no vino"));
    expect(screen.getByText("«Quién no vino»")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Escribir"));
    expect(onWrite).toHaveBeenCalledWith("Quién no vino");
  });

  test("un teléfono que no escucha deja escribir", async () => {
    const onWrite = await show(silent);
    expect(screen.getByText("Este teléfono no puede escuchar")).toBeTruthy();
    await fireEvent.press(screen.getByText("Escribir"));
    expect(onWrite).toHaveBeenCalled();
  });
});
