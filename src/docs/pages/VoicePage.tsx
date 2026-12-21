import { ThemaIcon } from "@/icons";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "./dos/DosDocLayout";
import { ToneByMoment } from "./voice/ToneByMoment";
import { TraitBoard } from "./voice/TraitBoard";
import { BannedWords, GrammarList, VocabularyList } from "./voice/VoiceRules";
import { VoiceTester } from "./voice/VoiceTester";
import { MOMENTS, VOCABULARY, VOICE_SUMMARY, voicePrompt } from "./voice/voiceData";

const GROUPS: DosGroup[] = [
  {
    id: "personalidad",
    label: "Personalidad",
    sections: [{ id: "rasgos", title: "Cuatro rasgos", lead: "Una sola voz para toda la plataforma. Clipper es esa misma voz cuando habla en primera persona.", content: <TraitBoard /> }],
  },
  {
    id: "tono",
    label: "Tono por momento",
    sections: [
      { id: "momentos", title: "La voz no cambia, el tono sí", lead: "Elige un momento: mira cómo llega quien lee, sus tres perillas y el mismo texto antes y después.", content: <ToneByMoment /> },
      { id: "probador", title: "Pruébalo", lead: "Escribe un texto, di dónde va y mira qué reglas rompe. Es la misma revisión que hace el MCP.", content: <VoiceTester /> },
    ],
  },
  {
    id: "gramatica",
    label: "Gramática",
    sections: [{ id: "reglas", title: "Diez reglas", lead: "Valen igual para dueños, barberos y clientes.", content: <GrammarList /> }],
  },
  {
    id: "vocabulario",
    label: "Vocabulario",
    sections: [
      { id: "palabras", title: "Una palabra para cada cosa", lead: "La de la izquierda. Si un catálogo usa otra, el check del sistema avisa con «palabra-vetada».", content: <VocabularyList /> },
      { id: "prohibidas", title: "Lo que no se escribe", lead: "Agrupado por motivo: decir por qué ayuda a encontrar la palabra que sí va.", content: <BannedWords /> },
    ],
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
