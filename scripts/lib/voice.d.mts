export interface VoiceTrait {
  id: string;
  name: string;
  is: string;
  isNot: string;
  /** El rasgo en un texto: cómo no va, cómo sí y por qué. */
  example: { before: string; after: string; why: string };
}

export interface VoiceMoment {
  id: string;
  name: string;
  reader: string;
  warmth: 1 | 2 | 3;
  energy: 1 | 2 | 3;
  detail: 1 | 2 | 3;
  exclaim: boolean;
  formula: string;
  before: string;
  after: string;
}

export interface VoiceRule {
  id: string;
  title: string;
  body: string;
  /** Un texto que la rompe y cómo queda bien. */
  bad: string;
  good: string;
}

export interface VoiceTerm {
  use: string;
  instead: string[];
  match: string;
  note: string;
}

export interface VoiceBanned {
  group: string;
  reason: string;
  words: string[];
}

export interface VoiceFinding {
  rule: string;
  message: string;
  /** Posición en el texto donde empieza lo encontrado. */
  at: number;
  /** Cuántos caracteres ocupa lo encontrado; 0 cuando la regla es de todo el texto. */
  length: number;
  level: "error" | "aviso";
}

export const VOICE_SUMMARY: string;
export const VOICE_TEST: string;
export const TRAITS: readonly VoiceTrait[];
export const MOMENTS: readonly VoiceMoment[];
export const GRAMMAR: readonly VoiceRule[];
export const VOCABULARY: readonly VoiceTerm[];
export const BANNED: readonly VoiceBanned[];
export const BUTTON_MAX: number;
export function reviewText(text: string, options?: { moment?: string }): VoiceFinding[];
export function voicePrompt(): string;
export function voiceMarkdown(): string;
