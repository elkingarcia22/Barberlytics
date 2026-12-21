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
export type VoiceLocale = "es" | "en";

/** La voz completa de un idioma. Los ids de rasgos, momentos y reglas son los mismos en los dos. */
export interface Voice {
  locale: VoiceLocale;
  summary: string;
  test: string;
  traits: readonly VoiceTrait[];
  moments: readonly VoiceMoment[];
  grammar: readonly VoiceRule[];
  vocabulary: readonly VoiceTerm[];
  banned: readonly VoiceBanned[];
  exceptions: readonly VoiceException[];
}

export const VOICES: Readonly<Record<VoiceLocale, Voice>>;
export const VOICE_LOCALES: readonly VoiceLocale[];
export function voiceFor(locale?: string): Voice;
export function localeForFile(file?: string): VoiceLocale;
export function reviewText(text: string, options?: { moment?: string; locale?: string }): VoiceFinding[];
export function voicePrompt(locale?: string): string;
export function voiceMarkdown(locale?: string): string;

export interface VoiceException {
  /** Expresión (como texto) de las claves donde vale la excepción. */
  keys: string;
  allow: string[];
  reason: string;
}

export interface VoiceEntryFinding extends VoiceFinding {
  /** El momento que se dedujo de la clave, si lo dice. */
  moment?: string;
  /** Dónde explica la doc esta regla. */
  guide?: { section: string; label: string };
}

export const BLOCKING_RULES: readonly string[];
export const RULE_GUIDE: Readonly<Record<string, { section: string; label: string }>>;
export const VOICE_EXCEPTIONS: readonly VoiceException[];
export function momentForKey(key: string, file?: string): string | undefined;
export function reviewEntry(key: string, text: string, options?: { file?: string; locale?: string }): VoiceEntryFinding[];
