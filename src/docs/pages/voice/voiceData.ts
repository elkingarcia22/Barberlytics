/**
 * La voz se lee de su única fuente, `scripts/lib/voice.mjs`: la misma que escribe `ai-tools/VOZ.md`,
 * alimenta las reglas `voz/*` de `npm run check` y responde `revisar_texto` en el MCP. La página no
 * guarda reglas propias.
 */
export {
  BANNED,
  BLOCKING_RULES,
  BUTTON_MAX,
  GRAMMAR,
  MOMENTS,
  RULE_GUIDE,
  TRAITS,
  VOCABULARY,
  VOICE_SUMMARY,
  VOICES,
  VOICE_EXCEPTIONS,
  VOICE_TEST,
  momentForKey,
  reviewEntry,
  reviewText,
  voiceFor,
  voicePrompt,
  type Voice,
  type VoiceAvoidedVerb,
  type VoiceFinding,
  type VoiceGlossaryTerm,
  type VoiceLocale,
  type VoiceMoment,
  type VoiceRule,
  type VoiceTrait,
  type VoiceVerb,
} from "../../../../scripts/lib/voice.mjs";

/** El texto de una regla trae `código` entre comillas invertidas: se parte para pintarlo. */
export function splitCode(text: string): { code: boolean; text: string }[] {
  return text.split(/(`[^`]+`)/).filter(Boolean).map((part) => (part.startsWith("`") ? { code: true, text: part.slice(1, -1) } : { code: false, text: part }));
}
