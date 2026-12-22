import type { ChatReply } from "./types";
import type { Recognizer, VoiceEngine } from "./voiceTypes";

/**
 * Los turnos de una conversación por voz, sin React ni navegador: escucha, entiende que la persona
 * hizo una pausa, pide la respuesta, la dice y vuelve a escuchar. La web y la app usan la misma; lo
 * que cambia es el `engine`, que es quien oye y habla.
 */
export type VoiceStatus = "listening" | "paused" | "thinking" | "speaking" | "answered" | "unsupported" | "denied";

export interface VoiceSessionConfig {
  engine: VoiceEngine;
  lang: string;
  ask: (text: string) => Promise<ChatReply>;
  /** Cuánto silencio, tras oír algo, cuenta como «ya terminé». */
  silenceMs?: number;
  /**
   * Conversación: la respuesta se dice en voz alta (voz de hombre, la de Clipper) y al terminar
   * vuelve a escuchar solo, como una llamada. Sin esto, la respuesta se queda escrita y en pausa.
   */
  conversation?: boolean;
  /**
   * Lo primero que dice el asistente al abrir (el saludo), antes de escuchar: así no se oye a sí
   * mismo y la conversación empieza como una llamada. Solo en conversación.
   */
  opening?: () => Promise<ChatReply>;
  /** Si al terminar de hablar vuelve a escuchar solo. Con un lector de pantalla activo, no. */
  autoResume?: () => boolean;
}

export interface VoiceSessionState {
  status: VoiceStatus;
  transcript: string;
  interim: string;
  reply: ChatReply | null;
  seconds: number;
  /** Por qué se quedó en pausa sin que nadie la pidiera. */
  problem: "unavailable" | "interrupted" | null;
  /** Cuenta las palabras que va diciendo Clipper: cada una mueve las ondas. */
  spokenWords: number;
}

export interface VoiceSession {
  getState: () => VoiceSessionState;
  subscribe: (listener: () => void) => () => void;
  /** Lo que puede cambiar con la sesión abierta. */
  configure: (config: Partial<VoiceSessionConfig>) => void;
  /** Abre: saluda o escucha. */
  start: () => void;
  /** Cierra: suelta el micrófono y calla. */
  stop: () => void;
  listen: () => void;
  pause: () => void;
  toggleMic: () => void;
  /** Lo que se toca en vez de decirlo (una opción en pantalla): se responde igual que si se hubiera dicho. */
  submit: (text: string) => void;
  reset: () => void;
}

const DEFAULT_SILENCE_MS = 1600;
/** Si la frase no está cerrada (aún no es definitiva) se espera más; si termina en «con», «a las»…, más aún. */
const OPEN_PHRASE_FACTOR = 1.5;
const UNFINISHED_PHRASE_FACTOR = 2;
const UNFINISHED_ENDING = /\b(con|y|o|a|al|las|la|el|los|de|del|para|por|que|en|mi|un|una|unos|the|and|or|with|at|for|to|my|an?)$/i;
/** Cortes seguidos del reconocedor (red, audio) que se reintentan antes de dejarlo en pausa. */
const MAX_RETRIES = 3;

export function createVoiceSession(initial: VoiceSessionConfig): VoiceSession {
  let config = initial;
  let state: VoiceSessionState = {
    status: initial.conversation && initial.opening ? "thinking" : initial.engine.canListen() ? "listening" : "unsupported",
    transcript: "",
    interim: "",
    reply: null,
    seconds: 0,
    problem: null,
    spokenWords: 0,
  };
  const listeners = new Set<() => void>();
  let open = false;
  /** El saludo se dice una vez por sesión (en desarrollo React monta los efectos dos veces). */
  let greeted = false;
  let recognizer: Recognizer | null = null;
  let stopSpeaking: (() => void) | null = null;
  let silence: ReturnType<typeof setTimeout> | undefined;
  let clock: ReturnType<typeof setInterval> | undefined;
  let retries = 0;
  /**
   * Cada reconocedor tiene su turno. Al dejar de escuchar (para contestar, en pausa o al cerrar) el
   * turno cambia: lo que el reconocedor anterior entregue tarde —Chrome suelta el final de lo que oyó
   * aunque se le haya parado— ya no cuenta, y no se pregunta dos veces lo mismo.
   */
  let turn = 0;
  /** Lo mismo para las respuestas: la que llega cuando ya se pidió otra, o tras cerrar, no se dice. */
  let request = 0;

  const patch = (next: Partial<VoiceSessionState>) => {
    state = { ...state, ...next };
    for (const listener of listeners) listener();
  };

  /** El cronómetro corre mientras se escucha. */
  const syncClock = () => {
    clearInterval(clock);
    clock = undefined;
    if (open && state.status === "listening") clock = setInterval(() => patch({ seconds: state.seconds + 1 }), 1000);
  };

  const setStatus = (status: VoiceStatus) => {
    patch({ status });
    syncClock();
  };

  const hush = () => {
    stopSpeaking?.();
    stopSpeaking = null;
  };

  const stopListening = () => {
    turn += 1;
    clearTimeout(silence);
    recognizer?.stop();
  };

  const resume = () => {
    patch({ transcript: "", interim: "" });
    listen();
  };

  /** La respuesta (o el saludo) en camino: se piensa, se dice en voz alta y se vuelve a escuchar. */
  const respond = (pending: Promise<ChatReply>) => {
    request += 1;
    const mine = request;
    setStatus("thinking");
    pending
      .then((reply) => {
        if (!open || mine !== request) return;
        patch({ reply });
        if (!config.conversation) return setStatus("answered");
        const next = () => (config.autoResume?.() === false ? setStatus("answered") : resume());
        if (!reply.text.trim()) return next();
        setStatus("speaking");
        stopSpeaking = config.engine.speak(
          reply.text,
          config.lang,
          () => {
            stopSpeaking = null;
            if (open && mine === request && state.status === "speaking") next();
          },
          { gender: "male", natural: true, onWord: () => patch({ spokenWords: state.spokenWords + 1 }) }
        );
      })
      .catch(() => {
        if (open && mine === request) setStatus("paused");
      });
  };

  const finishAndAsk = (text: string) => {
    stopListening();
    respond(config.ask(text));
  };

  const startRecognizer = () => {
    recognizer?.stop();
    turn += 1;
    const mine = turn;
    // Solo cuenta lo que oye este reconocedor mientras se está escuchando (no mientras piensa o habla).
    const isCurrent = () => mine === turn && state.status === "listening";
    recognizer = config.engine.createRecognizer({
      lang: config.lang,
      onTranscript: (transcript, interim) => {
        if (!isCurrent()) return;
        patch({ transcript, interim });
        clearTimeout(silence);
        // La pausa cuenta desde lo último que se oyó, firme o no: Chrome a veces tarda en dar la
        // frase por terminada y, si se esperara a eso, habría que mandarla a mano.
        const heard = [transcript, interim].filter(Boolean).join(" ").trim();
        retries = 0;
        // Una pausa para pensar a mitad de frase no es «ya terminé»: sin cerrar, o en «…con», se espera más.
        const factor = UNFINISHED_ENDING.test(heard) ? UNFINISHED_PHRASE_FACTOR : interim ? OPEN_PHRASE_FACTOR : 1;
        if (heard) silence = setTimeout(() => isCurrent() && finishAndAsk(heard), (config.silenceMs ?? DEFAULT_SILENCE_MS) * factor);
      },
      onError: (kind) => {
        if (mine !== turn) return;
        if (kind === "denied") return setStatus("denied");
        if (kind === "interrupted") {
          stopListening();
          patch({ problem: "interrupted" });
          return setStatus("paused");
        }
        // Un corte pasajero (red, audio): se sigue escuchando y `onEnd` lo retoma; tras varios seguidos, en pausa.
        retries += 1;
        if (retries > MAX_RETRIES) {
          retries = 0;
          patch({ problem: kind === "unavailable" ? "unavailable" : null });
          setStatus("paused");
        }
      },
      onEnd: () => {
        // El sistema corta solo cada cierto tiempo: si seguíamos escuchando, se retoma.
        if (isCurrent()) recognizer?.start();
      },
    });
    recognizer?.start();
  };

  function listen() {
    if (!config.engine.canListen()) return setStatus("unsupported");
    patch({ problem: null });
    setStatus("listening");
    startRecognizer();
  }

  const pause = () => {
    // En pausa tampoco se dice la respuesta que venga en camino.
    request += 1;
    hush();
    stopListening();
    setStatus("paused");
  };

  const reset = () => patch({ transcript: "", interim: "", reply: null, seconds: 0 });

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    configure(next) {
      config = { ...config, ...next };
    },
    start() {
      open = true;
      // Con saludo, primero habla el asistente y después se escucha (lo retoma `respond`).
      if (config.conversation && config.opening) {
        if (greeted) return;
        greeted = true;
        respond(config.opening());
      } else if (config.engine.canListen()) {
        startRecognizer();
        syncClock();
      }
    },
    stop() {
      open = false;
      stopListening();
      recognizer = null;
      hush();
      syncClock();
    },
    listen,
    pause,
    toggleMic() {
      // Mientras habla, tocar el micrófono lo interrumpe y escucha.
      if (state.status === "speaking") {
        hush();
        return resume();
      }
      if (state.status === "listening") return pause();
      if (state.status === "answered") reset();
      listen();
    },
    submit(text) {
      hush();
      patch({ transcript: text, interim: "" });
      finishAndAsk(text);
    },
    reset,
  };
}
