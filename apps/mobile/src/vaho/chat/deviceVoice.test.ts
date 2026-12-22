import * as Speech from "expo-speech";
import { ExpoSpeechRecognitionModule as Module } from "expo-speech-recognition";

import { deviceVoice } from "./deviceVoice";

const flush = () => new Promise<void>((resolve) => setImmediate(() => resolve()));
const mocked = Module as jest.Mocked<typeof Module>;

/** Los avisos del teléfono, para lanzarlos a mano. */
function listenersOf() {
  const map = new Map<string, (event: unknown) => void>();
  mocked.addListener.mockImplementation(((name: string, listener: (event: unknown) => void) => {
    map.set(name, listener);
    return { remove: () => map.delete(name) };
  }) as never);
  return (name: string, event: unknown = {}) => map.get(name)?.(event);
}

describe("deviceVoice", () => {
  test("va juntando lo dicho y separa lo que aún puede cambiar", async () => {
    const emit = listenersOf();
    const onTranscript = jest.fn();
    deviceVoice.createRecognizer({ lang: "es-CO", onTranscript })!.start();
    await flush();
    expect(Module.start).toHaveBeenCalledWith(expect.objectContaining({ lang: "es-CO", continuous: true, requiresOnDeviceRecognition: false }));
    emit("result", { isFinal: true, results: [{ transcript: "Quién no vino" }] });
    emit("result", { isFinal: false, results: [{ transcript: "esta" }] });
    expect(onTranscript).toHaveBeenLastCalledWith("Quién no vino", "esta");
    emit("result", { isFinal: true, results: [{ transcript: "esta semana" }] });
    expect(onTranscript).toHaveBeenLastCalledWith("Quién no vino esta semana", "");
  });

  test("sin permiso lo dice y no abre el micrófono", async () => {
    listenersOf();
    mocked.start.mockClear();
    mocked.requestPermissionsAsync.mockResolvedValueOnce({ granted: false } as never);
    const onError = jest.fn();
    deviceVoice.createRecognizer({ lang: "es-CO", onTranscript: jest.fn(), onError })!.start();
    await flush();
    expect(onError).toHaveBeenCalledWith("denied");
    expect(Module.start).not.toHaveBeenCalled();
  });

  test("si se detiene mientras se pide el permiso, no llega a oír", async () => {
    listenersOf();
    mocked.start.mockClear();
    const recognizer = deviceVoice.createRecognizer({ lang: "es-CO", onTranscript: jest.fn() })!;
    recognizer.start();
    recognizer.stop();
    await flush();
    expect(Module.start).not.toHaveBeenCalled();
  });

  test("un silencio no es un fallo; una llamada entrante, sí", async () => {
    const emit = listenersOf();
    const onError = jest.fn();
    deviceVoice.createRecognizer({ lang: "es-CO", onTranscript: jest.fn(), onError })!.start();
    await flush();
    emit("error", { error: "no-speech" });
    expect(onError).not.toHaveBeenCalled();
    emit("error", { error: "interrupted" });
    expect(onError).toHaveBeenCalledWith("interrupted");
  });

  test("habla sin marcas y avisa al terminar; callarlo no cuenta como terminar", async () => {
    const speak = Speech.speak as jest.Mock;
    const onEnd = jest.fn();
    deviceVoice.speak("**4 clientes** no vinieron.", "es-CO", onEnd);
    await flush();
    expect(speak).toHaveBeenCalledWith("4 clientes no vinieron.", expect.objectContaining({ language: "es-CO" }));
    speak.mock.lastCall![1].onDone();
    expect(onEnd).toHaveBeenCalledTimes(1);

    const later = jest.fn();
    const stop = deviceVoice.speak("Hola.", "es-CO", later);
    await flush();
    stop();
    speak.mock.lastCall![1].onDone();
    expect(later).not.toHaveBeenCalled();
  });
});
