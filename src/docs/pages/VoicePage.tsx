import { ThemaIcon } from "@/icons";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { ReviewRules } from "./voice/ReviewRules";
import { ToneByMoment } from "./voice/ToneByMoment";
import { TraitBoard } from "./voice/TraitBoard";
import { BannedWords, GrammarList, VocabularyGame, VocabularyList } from "./voice/VoiceRules";
import { VoiceTester } from "./voice/VoiceTester";
import { MOMENTS, VOCABULARY, VOICE_SUMMARY, voicePrompt } from "./voice/voiceData";

const GROUPS: DosGroup[] = [
  {
    id: "personalidad",
    label: "Personalidad",
    sections: [{ id: "rasgos", title: "Cuatro rasgos", lead: "Una sola voz para toda la plataforma, y Clipper es esa misma voz en primera persona. Mira cómo cambia un mensaje con cada rasgo.", content: <TraitBoard /> }],
  },
  {
    id: "tono",
    label: "Tono por momento",
    sections: [
      { id: "momentos", title: "La voz no cambia, el tono sí", lead: "Elige un momento: lo ves en la pieza donde aparece, primero como no va y enseguida como sí.", content: <ToneByMoment /> },
      { id: "probador", title: "Pruébalo", lead: "Escribe un texto, di dónde va y mira qué reglas rompe. Es la misma revisión que hace el MCP.", content: <VoiceTester /> },
    ],
  },
  {
    id: "gramatica",
    label: "Gramática",
    sections: [{ id: "reglas", title: "Diez reglas", lead: "Valen igual para dueños, barberos y clientes. Abre una y mírala en un texto.", content: <GrammarList /> }],
  },
  {
    id: "vocabulario",
    label: "Vocabulario",
    sections: [
      { id: "arregla", title: "Arregla la frase", lead: "La forma más rápida de aprender el vocabulario: usarlo.", content: <VocabularyGame /> },
      { id: "palabras", title: "Una palabra para cada cosa", lead: "La de la izquierda. Si un catálogo usa otra, el check del sistema avisa con «voz/vocabulario».", content: <VocabularyList /> },
      { id: "prohibidas", title: "Lo que no se escribe", lead: "Agrupado por motivo: decir por qué ayuda a encontrar la palabra que sí va.", content: <BannedWords /> },
    ],
  },
  {
    id: "revision",
    label: "En el código",
    sections: [{ id: "como-se-revisa", title: "Cómo se revisa", lead: "El check del sistema lee cada texto de los catálogos en español con estas mismas reglas, y el MCP hace lo mismo con «revisar_texto».", content: <ReviewRules /> }],
  },
];

/**
 * Fundamentos › Voz y tono. Idioma cuenta la mecánica (`t()`, formatos, plurales); esta página,
 * cómo habla Barberlytics. Todo lo que muestra sale de `scripts/lib/voice.mjs`.
 */
export function VoicePage() {
  return (
    <DosDocLayout
      title="Voz y tono"
      lead={VOICE_SUMMARY}
      chips={
        <>
          <DosChip icon={<ThemaIcon name="chat" className="size-3.5" />}>Tú, siempre</DosChip>
          <DosChip>{MOMENTS.length} momentos</DosChip>
          <DosChip>{VOCABULARY.length} términos</DosChip>
        </>
      }
      actions={<CopyAction text={voicePrompt()} label="Copiar para IA" />}
      groups={GROUPS}
    />
  );
}
