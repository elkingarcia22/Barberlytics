import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { useLocale } from "@/i18n";
import { ThemaIcon } from "@/icons";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { ReferenceShelf, VocabularyExplorer } from "./voice/Lexicon";
import { VOCABULARY_TAB_IDS } from "./voice/vocabularyTabs";
import { ReviewRules } from "./voice/ReviewRules";
import { ToneByMoment } from "./voice/ToneByMoment";
import { TraitBoard } from "./voice/TraitBoard";
import { VoiceLocaleContext } from "./voice/useVoice";
import { GrammarList } from "./voice/VoiceRules";
import { VoiceTester } from "./voice/VoiceTester";
import { voiceFor, voicePrompt, type VoiceLocale } from "./voice/voiceData";

const LOCALE_OPTIONS = [
  { value: "es", label: "Español" },
  { value: "en", label: "English" },
];

/** Los grupos de la página. Las piezas con estado propio se rehacen al cambiar de idioma (`key`). */
function groupsFor(locale: VoiceLocale): DosGroup[] {
  return [
    {
      id: "personalidad",
      label: "Personalidad",
      sections: [{ id: "rasgos", title: "Cuatro rasgos", lead: "Una sola voz para toda la plataforma, y Clipper es esa misma voz en primera persona. Mira cómo cambia un mensaje con cada rasgo.", content: <TraitBoard key={locale} /> }],
    },
    {
      id: "tono",
      label: "Tono por momento",
      sections: [
        { id: "momentos", title: "La voz no cambia, el tono sí", lead: "Elige un momento: lo ves en la pieza donde aparece, primero como no va y enseguida como sí.", content: <ToneByMoment key={locale} /> },
        { id: "referencias", title: "Textos para imitar", lead: "Textos reales del catálogo que ya suenan a la voz. Antes de escribir uno nuevo, mira cómo se resolvió el mismo momento.", content: <ReferenceShelf key={locale} /> },
        { id: "probador", title: "Pruébalo", lead: "Escribe un texto, di dónde va y mira qué reglas rompe. Es la misma revisión que hace el MCP.", content: <VoiceTester /> },
      ],
    },
    {
      id: "gramatica",
      label: "Gramática",
      sections: [{ id: "reglas", title: "Diez reglas", lead: "Valen igual para dueños, barberos y clientes. Abre una y mírala en un texto.", content: <GrammarList key={locale} /> }],
    },
    {
      id: "vocabulario",
      label: "Vocabulario",
      sections: [
        {
          id: "vocabulario-todo",
          aliases: [...VOCABULARY_TAB_IDS],
          title: "Las palabras de Barberlytics",
          lead: "Qué significa cada palabra, qué verbo lleva cada botón y qué no se escribe, una pestaña a la vez. Si un catálogo usa otra palabra, el check avisa.",
          content: <VocabularyExplorer key={locale} />,
        },
      ],
    },
    {
      id: "revision",
      label: "En el código",
      sections: [{ id: "como-se-revisa", title: "Cómo se revisa", lead: "El check del sistema lee cada texto de la plataforma y de la doc, en español y en inglés, con estas mismas reglas. El MCP hace lo mismo con «revisar_texto».", content: <ReviewRules /> }],
    },
  ];
}

/**
 * Fundamentos › Voz y tono. Idioma cuenta la mecánica (`t()`, formatos, plurales); esta página,
 * cómo habla Barberlytics. Todo lo que muestra sale de `scripts/lib/voice.mjs`, en el idioma que elija
 * el selector: la misma personalidad y las mismas reglas, escritas en español o en inglés. Empieza en
 * el idioma de la doc.
 */
export function VoicePage() {
  const { locale: docLocale } = useLocale();
  const [locale, setLocale] = React.useState<VoiceLocale>(docLocale === "en" ? "en" : "es");
  const voice = voiceFor(locale);
  const groups = React.useMemo(() => groupsFor(locale), [locale]);

  return (
    <VoiceLocaleContext.Provider value={locale}>
      <DosDocLayout
        title="Voz y tono"
        lead={voice.summary}
        chips={
          <>
            <DosChip icon={<ThemaIcon name="chat" className="size-3.5" />}>{locale === "en" ? "You, always" : "Tú, siempre"}</DosChip>
            <DosChip>{voice.moments.length} momentos</DosChip>
            <DosChip>{voice.glossary.length} términos</DosChip>
            <DosChip>{voice.verbs.length} verbos</DosChip>
          </>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl ariaLabel="Idioma de la voz" options={LOCALE_OPTIONS} value={locale} onChange={(value) => setLocale(value as VoiceLocale)} />
            <CopyAction text={voicePrompt(locale)} label="Copiar para IA" />
          </div>
        }
        groups={groups}
      />
    </VoiceLocaleContext.Provider>
  );
}
