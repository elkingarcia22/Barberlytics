import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { ChatReply } from "./types";
import { createVoiceSession, type VoiceSessionConfig } from "./voiceSession";
import type { RecognizerOptions } from "./voiceTypes";

function setup(config: Partial<VoiceSessionConfig> = {}) {
  let ear: RecognizerOptions | undefined;
  let endSpeech: (() => void) | undefined;
  let answer: (reply: ChatReply) => void = () => {};
  const speak = vi.fn((_text: string, _lang: string, onEnd?: () => void) => {
    endSpeech = onEnd;
    return () => {};
  });
  const ask = vi.fn(() => new Promise<ChatReply>((resolve) => (answer = resolve)));
  const session = createVoiceSession({
    engine: { canListen: () => true, createRecognizer: (options) => ((ear = options), { start: () => {}, stop: () => {} }), speak },
    lang: "es-CO",
    ask,
    conversation: true,
    ...config,
  });
  session.start();
  return { session, ask, speak, hear: (text: string) => ear?.onTranscript(text, ""), endSpeech: () => endSpeech?.(), answer: async (text: string) => { answer({ text }); await vi.advanceTimersByTimeAsync(0); } };
}

describe("createVoiceSession", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test("escucha, contesta en voz alta y vuelve a escuchar", async () => {
    const { session, ask, speak, hear, answer, endSpeech } = setup();
    hear("quién sigue");
    vi.advanceTimersByTime(1700);
    expect(ask).toHaveBeenCalledWith("quién sigue");
    expect(session.getState().status).toBe("thinking");
    await answer("Sigue Mateo.");
    expect(speak).toHaveBeenCalledOnce();
    endSpeech();
    expect(session.getState()).toMatchObject({ status: "listening", transcript: "", reply: { text: "Sigue Mateo." } });
  });

  test("si se cierra mientras piensa, no habla", async () => {
    const { session, speak, hear, answer } = setup();
    hear("quién sigue");
    vi.advanceTimersByTime(1700);
    session.stop();
    await answer("Sigue Mateo.");
    expect(speak).not.toHaveBeenCalled();
  });

  test("en pausa, la respuesta que venía en camino no se dice", async () => {
    const { session, speak, hear, answer } = setup();
    hear("quién sigue");
    vi.advanceTimersByTime(1700);
    session.pause();
    await answer("Sigue Mateo.");
    expect(speak).not.toHaveBeenCalled();
    expect(session.getState().status).toBe("paused");
  });

  test("con un lector de pantalla no vuelve a escuchar sola", async () => {
    const { session, hear, answer, endSpeech } = setup({ autoResume: () => false });
    hear("quién sigue");
    vi.advanceTimersByTime(1700);
    await answer("Sigue Mateo.");
    endSpeech();
    expect(session.getState().status).toBe("answered");
  });

  test("el cronómetro solo corre mientras escucha", () => {
    const { session } = setup();
    vi.advanceTimersByTime(3000);
    expect(session.getState().seconds).toBe(3);
    session.pause();
    vi.advanceTimersByTime(3000);
    expect(session.getState().seconds).toBe(3);
  });
});
