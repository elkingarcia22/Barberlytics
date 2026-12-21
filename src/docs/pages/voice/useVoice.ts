import * as React from "react";
import { reviewText, voiceFor, type Voice, type VoiceFinding, type VoiceLocale } from "./voiceData";

/** Lo poco que pintan las superficies de muestra fuera del texto de la voz, en cada idioma. */
const SURFACE_WORDS: Record<VoiceLocale, { cancel: string; delete: string }> = {
  es: { cancel: "Cancelar", delete: "Borrar" },
  en: { cancel: "Cancel", delete: "Delete" },
};

/** El idioma de la voz que enseña la página: lo elige el selector de `VoicePage`. */
export const VoiceLocaleContext = React.createContext<VoiceLocale>("es");

export interface VoiceView {
  locale: VoiceLocale;
  voice: Voice;
  /** `reviewText` con el idioma de la página. */
  review: (text: string, options?: { moment?: string }) => VoiceFinding[];
  words: { cancel: string; delete: string };
}

/** La voz del idioma elegido en la página, con su revisor. */
export function useVoice(): VoiceView {
  const locale = React.useContext(VoiceLocaleContext);
  return React.useMemo(() => ({ locale, voice: voiceFor(locale), review: (text: string, options?: { moment?: string }) => reviewText(text, { ...options, locale }), words: SURFACE_WORDS[locale] }), [locale]);
}
