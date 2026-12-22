/** Lo que el modo voz necesita de quien escucha y habla: el navegador en la web, el teléfono en la app. */

export interface Recognizer {
  start: () => void;
  stop: () => void;
}

export interface RecognizerOptions {
  lang: string;
  /** Lo dicho hasta ahora: lo firme y lo que aún se está entendiendo. */
  onTranscript: (finalText: string, interimText: string) => void;
  /**
   * `denied` si no hay permiso; `interrupted` si otra app tomó el micrófono (una llamada); el resto
   * son fallos del servicio (`unavailable`, sin red).
   */
  onError?: (kind: "denied" | "unavailable" | "interrupted" | "other") => void;
  onEnd?: () => void;
}

export type VoiceGender = "male" | "female";

export interface SpeakOptions {
  /** Con qué voz: Clipper habla con voz de hombre. */
  gender?: VoiceGender;
  /** Cada palabra que dice (para que las ondas se muevan con su voz). */
  onWord?: () => void;
  /**
   * Con la voz natural del servicio de voz (`api/tts`) si está configurado; si no, la del navegador.
   * La conversación por voz con Clipper la usa; leer un mensaje en el chat, no.
   */
  natural?: boolean;
}

export interface VoiceEngine {
  canListen: () => boolean;
  /** Un reconocedor continuo con resultados parciales; `null` si no se puede. */
  createRecognizer: (options: RecognizerOptions) => Recognizer | null;
  /** Dice un texto y devuelve cómo pararlo. */
  speak: (text: string, lang: string, onEnd?: () => void, options?: SpeakOptions) => () => void;
}
